export interface AndroidFileEntry {
  path: string;
  category: 'gradle' | 'manifest' | 'kotlin' | 'res';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidFileEntry[] = [
  {
    path: 'settings.gradle.kts',
    category: 'gradle',
    description: 'Root Gradle settings defining module :app and Google/Maven repositories',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "CallQueue"
include(":app")`
  },
  {
    path: 'build.gradle.kts',
    category: 'gradle',
    description: 'Root build configuration with Kotlin, Compose, and KSP plugin definitions',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.ksp) apply false
}`
  },
  {
    path: 'gradle.properties',
    category: 'gradle',
    description: 'JVM arguments and AndroidX configuration flags',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official`
  },
  {
    path: 'gradle/libs.versions.toml',
    category: 'gradle',
    description: 'Modern Version Catalog for AGP 8.7, Kotlin 2.0.21, Compose, and Room 2.6.1',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
room = "2.6.1"
ksp = "2.0.21-1.0.27"
coroutines = "1.9.0"
navigationCompose = "2.8.5"
materialIconsExtended = "1.7.6"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended", version.ref = "materialIconsExtended" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }

# Room Database
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }

# Coroutines
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }`
  },
  {
    path: 'app/build.gradle.kts',
    category: 'gradle',
    description: 'App module configuration: minSdk 26, targetSdk 35, Java 17, Room KSP, Compose',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.callqueue.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.callqueue.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)

    // Room Database
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)

    // Coroutines
    implementation(libs.kotlinx.coroutines.android)

    debugImplementation(libs.androidx.ui.tooling)
}`
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'manifest',
    description: 'Declares CALL_PHONE, READ_PHONE_STATE, BroadcastReceiver, FileProvider (No Internet permission)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Permission to place direct calls with the physical company SIM -->
    <uses-permission android:name="android.permission.CALL_PHONE" />

    <!-- Permission to detect call state (OFFHOOK / IDLE) to trigger Call Result screen when call ends -->
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />

    <!-- Permission for scheduled callback reminders on Android 13+ -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Pure offline app: NO android.permission.INTERNET is requested for complete privacy -->

    <application
        android:name=".CallQueueApp"
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.CallQueue">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.CallQueue"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Broadcast receiver to detect call completion across Android versions -->
        <receiver
            android:name=".telecom.CallStateReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.PHONE_STATE" />
            </intent-filter>
        </receiver>

        <!-- Provider for secure CSV export sharing -->
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.provider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

    </application>

</manifest>`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/CallQueueApp.kt',
    category: 'kotlin',
    description: 'Application class initializing Room Database, Repository, and Notification channels',
    content: `package com.callqueue.app

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import com.callqueue.app.data.database.CallQueueDatabase
import com.callqueue.app.data.repository.CallQueueRepository
import com.callqueue.app.telecom.CallManager

class CallQueueApp : Application() {

    val database by lazy { CallQueueDatabase.getDatabase(this) }
    val repository by lazy { CallQueueRepository(database) }
    val callManager by lazy { CallManager(this) }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannels()
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channelId = "callqueue_reminders"
            val name = "Customer Callbacks"
            val descriptionText = "Notifications for scheduled customer callbacks"
            val importance = NotificationManager.IMPORTANCE_HIGH
            val channel = NotificationChannel(channelId, name, importance).apply {
                description = descriptionText
            }
            val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/telecom/CallManager.kt',
    category: 'kotlin',
    description: 'Dual-SIM telephony router: supports TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE & vendor dual-SIM slots',
    content: `package com.callqueue.app.telecom

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.telecom.PhoneAccountHandle
import android.telecom.TelecomManager
import android.telephony.SubscriptionInfo
import android.telephony.SubscriptionManager
import androidx.core.content.ContextCompat
import com.callqueue.app.domain.model.CallingMode
import com.callqueue.app.domain.model.SimSlot

class CallManager(private val context: Context) {

    private val telecomManager = context.getSystemService(Context.TELECOM_SERVICE) as? TelecomManager
    private val subscriptionManager = context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as? SubscriptionManager

    @SuppressLint("MissingPermission")
    fun getActiveSimCards(): List<SimCardInfo> {
        val simList = mutableListOf<SimCardInfo>()
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
            return listOf(
                SimCardInfo(slotIndex = 0, displayName = "SIM 1 (Company)", carrierName = "Cellular"),
                SimCardInfo(slotIndex = 1, displayName = "SIM 2 (Personal)", carrierName = "Cellular")
            )
        }

        try {
            val subs: List<SubscriptionInfo>? = subscriptionManager?.activeSubscriptionInfoList
            if (!subs.isNullOrEmpty()) {
                subs.forEach { sub ->
                    simList.add(
                        SimCardInfo(
                            slotIndex = sub.simSlotIndex,
                            displayName = sub.displayName?.toString() ?: "SIM \${sub.simSlotIndex + 1}",
                            carrierName = sub.carrierName?.toString() ?: "Unknown",
                            subscriptionId = sub.subscriptionId
                        )
                    )
                }
            } else {
                simList.add(SimCardInfo(slotIndex = 0, displayName = "SIM 1", carrierName = "Default"))
                simList.add(SimCardInfo(slotIndex = 1, displayName = "SIM 2", carrierName = "Default"))
            }
        } catch (e: Exception) {
            simList.add(SimCardInfo(slotIndex = 0, displayName = "SIM 1", carrierName = "Fallback"))
        }

        return simList
    }

    fun placeCall(phoneNumber: String, simSlot: SimSlot, callingMode: CallingMode): CallInitiationResult {
        val cleanPhone = phoneNumber.trim()
        val uri = Uri.parse("tel:\${Uri.encode(cleanPhone)}")

        val hasCallPermission = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.CALL_PHONE
        ) == PackageManager.PERMISSION_GRANTED

        val intentAction = if (callingMode == CallingMode.DIRECT && hasCallPermission) {
            Intent.ACTION_CALL
        } else {
            Intent.ACTION_DIAL
        }

        val intent = Intent(intentAction, uri).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }

        attachSimExtras(intent, simSlot)

        return try {
            context.startActivity(intent)
            CallInitiationResult.Success(
                actionUsed = intentAction,
                simSlot = simSlot,
                isDirectCall = (intentAction == Intent.ACTION_CALL)
            )
        } catch (e: SecurityException) {
            try {
                val fallbackIntent = Intent(Intent.ACTION_DIAL, uri).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                context.startActivity(fallbackIntent)
                CallInitiationResult.FallbackToDialer("Direct call permission denied, opened dialer.")
            } catch (err: Exception) {
                CallInitiationResult.Error("Failed to open dialer: \${err.localizedMessage}")
            }
        } catch (e: Exception) {
            CallInitiationResult.Error("Call failed: \${e.localizedMessage}")
        }
    }

    @SuppressLint("MissingPermission")
    private fun attachSimExtras(intent: Intent, simSlot: SimSlot) {
        if (simSlot == SimSlot.DEFAULT) return

        val targetSlotIndex = simSlot.slotIndex

        if (telecomManager != null && ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
            try {
                val callCapableAccounts: List<PhoneAccountHandle>? = telecomManager.callCapablePhoneAccounts
                if (!callCapableAccounts.isNullOrEmpty() && targetSlotIndex < callCapableAccounts.size) {
                    val handle = callCapableAccounts[targetSlotIndex]
                    intent.putExtra(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, handle)
                }
            } catch (e: Exception) {
            }
        }

        intent.putExtra("com.android.phone.extra.slot", targetSlotIndex)
        intent.putExtra("Cdma_SimId", targetSlotIndex)
        intent.putExtra("simSlot", targetSlotIndex)
        intent.putExtra("slot", targetSlotIndex)
        intent.putExtra("sim_index", targetSlotIndex)
    }
}

data class SimCardInfo(
    val slotIndex: Int,
    val displayName: String,
    val carrierName: String,
    val subscriptionId: Int = -1
)

sealed class CallInitiationResult {
    data class Success(val actionUsed: String, val simSlot: SimSlot, val isDirectCall: Boolean) : CallInitiationResult()
    data class FallbackToDialer(val message: String) : CallInitiationResult()
    data class Error(val message: String) : CallInitiationResult()
}`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/telecom/CallStateReceiver.kt',
    category: 'kotlin',
    description: 'Listens to phone state transitions (IDLE -> OFFHOOK -> IDLE) to bring up the Call Result dialog',
    content: `package com.callqueue.app.telecom

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow

object CallEventBus {
    private val _callEndedEvents = MutableSharedFlow<Long>(extraBufferCapacity = 5)
    val callEndedEvents: SharedFlow<Long> = _callEndedEvents.asSharedFlow()

    private var wasCallActive = false
    private var callStartTime = 0L

    fun notifyCallStarted() {
        wasCallActive = true
        callStartTime = System.currentTimeMillis()
    }

    fun notifyCallEnded() {
        if (wasCallActive) {
            val duration = (System.currentTimeMillis() - callStartTime) / 1000
            wasCallActive = false
            _callEndedEvents.tryEmit(duration)
        }
    }

    fun isCallActive(): Boolean = wasCallActive
}

class CallStateReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action != TelephonyManager.ACTION_PHONE_STATE_CHANGED) return

        val stateStr = intent.getStringExtra(TelephonyManager.EXTRA_STATE) ?: return

        when (stateStr) {
            TelephonyManager.EXTRA_STATE_OFFHOOK -> {
                CallEventBus.notifyCallStarted()
            }
            TelephonyManager.EXTRA_STATE_IDLE -> {
                CallEventBus.notifyCallEnded()
            }
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/data/database/CallQueueDatabase.kt',
    category: 'kotlin',
    description: 'Room SQLite Database definition with Customer, QueueItem, CallSession, CallbackItem',
    content: `package com.callqueue.app.data.database

import android.content.Context
import androidx.room.*
import com.callqueue.app.data.dao.CallSessionDao
import com.callqueue.app.data.dao.CallbackDao
import com.callqueue.app.data.dao.CustomerDao
import com.callqueue.app.data.dao.QueueDao
import com.callqueue.app.data.entity.CallSession
import com.callqueue.app.data.entity.CallbackItem
import com.callqueue.app.data.entity.Customer
import com.callqueue.app.data.entity.QueueItem
import com.callqueue.app.domain.model.CallResult
import com.callqueue.app.domain.model.CustomerStatus

class Converters {
    @TypeConverter
    fun fromCustomerStatus(status: CustomerStatus): String = status.name

    @TypeConverter
    fun toCustomerStatus(value: String): CustomerStatus =
        try { CustomerStatus.valueOf(value) } catch (e: Exception) { CustomerStatus.PENDING }

    @TypeConverter
    fun fromCallResult(result: CallResult): String = result.name

    @TypeConverter
    fun toCallResult(value: String): CallResult =
        try { CallResult.valueOf(value) } catch (e: Exception) { CallResult.OTHER }
}

@Database(
    entities = [
        Customer::class,
        QueueItem::class,
        CallSession::class,
        CallbackItem::class
    ],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class CallQueueDatabase : RoomDatabase() {

    abstract fun customerDao(): CustomerDao
    abstract fun queueDao(): QueueDao
    abstract fun callSessionDao(): CallSessionDao
    abstract fun callbackDao(): CallbackDao

    companion object {
        @Volatile
        private var INSTANCE: CallQueueDatabase? = null

        fun getDatabase(context: Context): CallQueueDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    CallQueueDatabase::class.java,
                    "callqueue_local.db"
                ).fallbackToDestructiveMigration().build()
                INSTANCE = instance
                instance
            }
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/util/PhoneNumberValidator.kt',
    category: 'kotlin',
    description: 'Indian 10-digit phone validator & normalizer (strips +91, 0, dashes) and duplicate detector',
    content: `package com.callqueue.app.util

data class ValidatedNumber(
    val name: String,
    val rawPhone: String,
    val normalizedPhone: String,
    val isValid: Boolean,
    val rejectionReason: String? = null
)

data class ValidationReport(
    val totalRows: Int,
    val validNumbers: List<ValidatedNumber>,
    val duplicates: List<ValidatedNumber>,
    val invalidNumbers: List<ValidatedNumber>
)

object PhoneNumberValidator {

    fun normalize(rawInput: String): String {
        var cleaned = rawInput.trim().replace(Regex("[\\\\s\\\\-\\\\(\\\\)\\\\.]"), "")

        if (cleaned.startsWith("+91")) {
            cleaned = cleaned.substring(3)
        } else if (cleaned.startsWith("91") && cleaned.length == 12) {
            cleaned = cleaned.substring(2)
        } else if (cleaned.startsWith("0") && cleaned.length == 11) {
            cleaned = cleaned.substring(1)
        }

        return cleaned
    }

    fun validateSingle(name: String, rawPhone: String): ValidatedNumber {
        if (rawPhone.isBlank()) {
            return ValidatedNumber(name, rawPhone, "", false, "Empty phone number")
        }

        val normalized = normalize(rawPhone)

        if (!normalized.matches(Regex("^[0-9]+$"))) {
            return ValidatedNumber(name, rawPhone, normalized, false, "Contains invalid symbols")
        }

        if (normalized.length == 10) {
            val firstDigit = normalized.first()
            if (firstDigit in listOf('6', '7', '8', '9')) {
                return ValidatedNumber(name, rawPhone, normalized, true)
            } else {
                return ValidatedNumber(name, rawPhone, normalized, false, "10-digit number must start with 6, 7, 8, or 9")
            }
        }

        if (normalized.length in 8..15) {
            return ValidatedNumber(name, rawPhone, normalized, true)
        }

        return ValidatedNumber(
            name,
            rawPhone,
            normalized,
            false,
            "Invalid length (\${normalized.length} digits, expected 10 digits)"
        )
    }

    fun validateList(entries: List<Pair<String, String>>, existingPhones: Set<String> = emptySet()): ValidationReport {
        val validList = mutableListOf<ValidatedNumber>()
        val duplicatesList = mutableListOf<ValidatedNumber>()
        val invalidList = mutableListOf<ValidatedNumber>()

        val seenInCurrentBatch = mutableSetOf<String>()

        for ((name, rawPhone) in entries) {
            val result = validateSingle(name, rawPhone)
            if (!result.isValid) {
                invalidList.add(result)
            } else {
                val phone = result.normalizedPhone
                if (seenInCurrentBatch.contains(phone) || existingPhones.contains(phone)) {
                    duplicatesList.add(result.copy(rejectionReason = "Duplicate phone number in queue"))
                } else {
                    seenInCurrentBatch.add(phone)
                    validList.add(result)
                }
            }
        }

        return ValidationReport(
            totalRows = entries.size,
            validNumbers = validList,
            duplicates = duplicatesList,
            invalidNumbers = invalidList
        )
    }
}`
  },
  {
    path: 'app/src/main/java/com/callqueue/app/MainActivity.kt',
    category: 'kotlin',
    description: 'Jetpack Compose entry Activity with runtime permissions, BottomNavigationBar, and dialogs',
    content: `package com.callqueue.app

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
                        Toast.makeText(this, "Call permission not granted. Assisted dialing enabled.", Toast.LENGTH_LONG).show()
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
                        modifier = Modifier.fillMaxSize().padding(innerPadding),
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
                                onCallNow = { queueViewModel.initiateCall(selectedSimSlot, callingMode) },
                                onSkipCustomer = { queueViewModel.skipCurrentCustomer() },
                                onTogglePause = { queueViewModel.toggleQueuePause() },
                                onOpenImport = { showImportDialog = true }
                            )

                            Screen.Queue -> QueueScreen(
                                queueItems = queueItems,
                                onCallItem = { item -> queueViewModel.initiateCall(selectedSimSlot, callingMode) },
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
                                onCallCustomer = { callback -> queueViewModel.initiateCall(selectedSimSlot, callingMode) },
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

                    if (showImportDialog) {
                        ImportDialog(
                            onDismiss = { showImportDialog = false },
                            onValidateInput = { raw -> queueViewModel.validateRawInput(raw) },
                            onConfirmImport = { report ->
                                queueViewModel.importValidatedNumbers(report) { count ->
                                    showImportDialog = false
                                    Toast.makeText(this@MainActivity, "Added \$count numbers to queue", Toast.LENGTH_SHORT).show()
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
            val uri: Uri = FileProvider.getUriForFile(this, "\${packageName}.provider", file)
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/csv"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(sendIntent, "Export CSV"))
        } catch (e: Exception) {
            Toast.makeText(this, "Export saved locally", Toast.LENGTH_SHORT).show()
        }
    }
}`
  }
];
