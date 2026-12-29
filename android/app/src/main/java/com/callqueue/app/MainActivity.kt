package com.callqueue.app

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.core.content.FileProvider
import com.callqueue.app.ui.screens.*
import com.callqueue.app.ui.theme.CallQueueTheme
import com.callqueue.app.viewmodel.CallbackViewModel
import com.callqueue.app.viewmodel.HistoryViewModel
import com.callqueue.app.viewmodel.QueueViewModel
import com.callqueue.app.viewmodel.SettingsViewModel
import java.io.File

sealed class Screen(val route: String, val title: String, val icon: ImageVector) {
    object Home : Screen("home", "Home", Icons.Default.Home)
    object Queue : Screen("queue", "Queue", Icons.Default.FormatListNumbered)
    object History : Screen("history", "History", Icons.Default.History)
    object Callbacks : Screen("callbacks", "Callbacks", Icons.Default.EventNote)
    object Settings : Screen("settings", "Settings", Icons.Default.Settings)
}

class MainActivity : ComponentActivity() {

    private val queueViewModel: QueueViewModel by viewModels()
    private val historyViewModel: HistoryViewModel by viewModels()
    private val callbackViewModel: CallbackViewModel by viewModels()
    private val settingsViewModel: SettingsViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            CallQueueTheme {
                // Request sensitive permissions cleanly
                val permissionsToRequest = remember {
                    val list = mutableListOf(
                        Manifest.permission.CALL_PHONE,
                        Manifest.permission.READ_PHONE_STATE
                    )
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        list.add(Manifest.permission.POST_NOTIFICATIONS)
                    }
                    list.toTypedArray()
                }

                val permissionLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.RequestMultiplePermissions()
                ) { results ->
                    val callGranted = results[Manifest.permission.CALL_PHONE] ?: false
                    if (!callGranted) {
                        Toast.makeText(
                            this,
                            "Call permission not granted. Falling back to Assisted dialing.",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }

                LaunchedEffect(Unit) {
                    permissionLauncher.launch(permissionsToRequest)
                }

                var currentScreen by remember { mutableStateOf<Screen>(Screen.Home) }
                var showImportDialog by remember { mutableStateOf(false) }

                val currentCustomer by queueViewModel.currentCustomer.collectAsState()
                val totalCount by queueViewModel.totalCount.collectAsState(initial = 0)
                val completedCount by queueViewModel.completedCount.collectAsState(initial = 0)
                val remainingCount by queueViewModel.remainingCount.collectAsState(initial = 0)
                val isQueuePaused by queueViewModel.isQueuePaused.collectAsState()
                val showResultDialog by queueViewModel.showResultDialog.collectAsState()
                val callDuration by queueViewModel.callDuration.collectAsState()

                val queueItems by queueViewModel.allQueueItems.collectAsState(initial = emptyList())
                val sessions by historyViewModel.filteredSessions.collectAsState()
                val stats by historyViewModel.todayStats.collectAsState()
                val dateFilter by historyViewModel.dateFilter.collectAsState()
                val resultFilter by historyViewModel.resultFilter.collectAsState()
                val callbacks by callbackViewModel.pendingCallbacks.collectAsState()

                val selectedSimSlot by settingsViewModel.selectedSimSlot.collectAsState()
                val sim1Label by settingsViewModel.sim1Label.collectAsState()
                val sim2Label by settingsViewModel.sim2Label.collectAsState()
                val callingMode by settingsViewModel.callingMode.collectAsState()
                val confirmBeforeCall by settingsViewModel.confirmBeforeCall.collectAsState()
                val autoMoveToNext by settingsViewModel.autoMoveToNext.collectAsState()
                val activeSims by settingsViewModel.activeSimCards.collectAsState()

                // Listen to toasts from QueueViewModel
                LaunchedEffect(Unit) {
                    queueViewModel.userMessage.collect { msg ->
                        Toast.makeText(this@MainActivity, msg, Toast.LENGTH_SHORT).show()
                    }
                }

                Scaffold(
                    bottomBar = {
                        NavigationBar {
                            val items = listOf(
                                Screen.Home,
                                Screen.Queue,
                                Screen.History,
                                Screen.Callbacks,
                                Screen.Settings
                            )
                            items.forEach { screen ->
                                NavigationBarItem(
                                    icon = { Icon(screen.icon, contentDescription = screen.title) },
                                    label = { Text(screen.title) },
                                    selected = currentScreen == screen,
                                    onClick = { currentScreen = screen }
                                )
                            }
                        }
                    }
                ) { innerPadding ->
                    Surface(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                        color = MaterialTheme.colorScheme.background
                    ) {
                        when (currentScreen) {
                            Screen.Home -> HomeScreen(
                                currentCustomer = currentCustomer,
                                totalCount = totalCount,
                                completedCount = completedCount,
                                remainingCount = remainingCount,
                                isQueuePaused = isQueuePaused,
                                selectedSimSlot = selectedSimSlot,
                                sim1Label = sim1Label,
                                callingMode = callingMode,
                                onCallNow = {
                                    queueViewModel.initiateCall(selectedSimSlot, callingMode)
                                },
                                onSkipCustomer = { queueViewModel.skipCurrentCustomer() },
                                onTogglePause = { queueViewModel.toggleQueuePause() },
                                onOpenImport = { showImportDialog = true }
                            )

                            Screen.Queue -> QueueScreen(
                                queueItems = queueItems,
                                onCallItem = { item ->
                                    queueViewModel.initiateCall(selectedSimSlot, callingMode)
                                },
                                onDeleteItem = { id -> queueViewModel.deleteItem(id) },
                                onClearCompleted = { queueViewModel.clearCompleted() },
                                onOpenImport = { showImportDialog = true }
                            )

                            Screen.History -> HistoryScreen(
                                sessions = sessions,
                                stats = stats,
                                selectedDateFilter = dateFilter,
                                selectedResultFilter = resultFilter,
                                onSelectDateFilter = { historyViewModel.setDateFilter(it) },
                                onSelectResultFilter = { historyViewModel.setResultFilter(it) },
                                onExportCsv = {
                                    val csvData = historyViewModel.generateCsvExport(sessions)
                                    shareCsvExport(csvData, "callqueue_history.csv")
                                }
                            )

                            Screen.Callbacks -> CallbackScreen(
                                callbacks = callbacks,
                                onCallCustomer = { callback ->
                                    queueViewModel.initiateCall(selectedSimSlot, callingMode)
                                },
                                onCompleteCallback = { id -> callbackViewModel.markCompleted(id) }
                            )

                            Screen.Settings -> SettingsScreen(
                                selectedSimSlot = selectedSimSlot,
                                sim1Label = sim1Label,
                                sim2Label = sim2Label,
                                callingMode = callingMode,
                                confirmBeforeCall = confirmBeforeCall,
                                autoMoveToNext = autoMoveToNext,
                                activeSims = activeSims,
                                onSelectSim = { settingsViewModel.setSelectedSim(it) },
                                onUpdateSim1Label = { settingsViewModel.setSim1Label(it) },
                                onUpdateSim2Label = { settingsViewModel.setSim2Label(it) },
                                onSelectCallingMode = { settingsViewModel.setCallingMode(it) },
                                onToggleConfirmBeforeCall = { settingsViewModel.setConfirmBeforeCall(it) },
                                onToggleAutoMoveToNext = { settingsViewModel.setAutoMoveToNext(it) },
                                onExportAllData = {
                                    val csvData = historyViewModel.generateCsvExport(sessions)
                                    shareCsvExport(csvData, "callqueue_full_backup.csv")
                                },
                                onDeleteAllData = {
                                    settingsViewModel.deleteAllData {
                                        queueViewModel.refreshNextCustomer()
                                        Toast.makeText(this@MainActivity, "All data deleted.", Toast.LENGTH_SHORT).show()
                                    }
                                }
                            )
                        }
                    }

                    // Call Result Dialog
                    if (showResultDialog && currentCustomer != null) {
                        CallResultDialog(
                            phoneNumber = currentCustomer!!.customer.phoneNumber,
                            customerName = currentCustomer!!.customer.name,
                            durationSeconds = callDuration,
                            onSaveAndNext = { result, notes, cbDate, cbTime, cbEpoch ->
                                queueViewModel.saveCallResult(
                                    result = result,
                                    notes = notes,
                                    simUsed = if (selectedSimSlot == com.callqueue.app.domain.model.SimSlot.SIM_2) sim2Label else sim1Label,
                                    callbackDate = cbDate,
                                    callbackTime = cbTime,
                                    callbackEpoch = cbEpoch
                                )
                            },
                            onDismiss = { queueViewModel.dismissResultDialog() }
                        )
                    }

                    // Import Dialog
                    if (showImportDialog) {
                        ImportDialog(
                            onDismiss = { showImportDialog = false },
                            onValidateInput = { raw -> queueViewModel.validateRawInput(raw) },
                            onConfirmImport = { report ->
                                queueViewModel.importValidatedNumbers(report) { count ->
                                    showImportDialog = false
                                    Toast.makeText(this@MainActivity, "Added $count numbers to queue", Toast.LENGTH_SHORT).show()
                                }
                            }
                        )
                    }
                }
            }
        }
    }

    private fun shareCsvExport(csvContent: String, fileName: String) {
        try {
            val file = File(cacheDir, fileName)
            file.writeText(csvContent)

            val uri: Uri = FileProvider.getUriForFile(this, "${packageName}.provider", file)
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/csv"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(sendIntent, "Export CSV"))
        } catch (e: Exception) {
            Toast.makeText(this, "Export ready (Saved locally)", Toast.LENGTH_SHORT).show()
        }
    }
}
