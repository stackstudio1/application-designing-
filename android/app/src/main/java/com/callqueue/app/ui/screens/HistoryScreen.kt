package com.callqueue.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.callqueue.app.data.entity.CallSession
import com.callqueue.app.domain.model.CallResult
import com.callqueue.app.ui.theme.EmeraldGreen
import com.callqueue.app.viewmodel.DateFilter
import com.callqueue.app.viewmodel.TelecallerStats
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HistoryScreen(
    sessions: List<CallSession>,
    stats: TelecallerStats,
    selectedDateFilter: DateFilter,
    selectedResultFilter: CallResult?,
    onSelectDateFilter: (DateFilter) -> Unit,
    onSelectResultFilter: (CallResult?) -> Unit,
    onExportCsv: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("CALL HISTORY", fontWeight = FontWeight.Bold) },
                actions = {
                    IconButton(onClick = onExportCsv) {
                        Icon(Icons.Default.Download, contentDescription = "Export CSV")
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp)
        ) {
            // Productivity Summary Box
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Today's Productivity", fontWeight = FontWeight.Bold)
                        Text(
                            text = "Rate: ${String.format("%.1f", stats.connectionRate)}%",
                            fontWeight = FontWeight.ExtraBold,
                            color = EmeraldGreen
                        )
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        SmallStat("Total", stats.totalCalls.toString())
                        SmallStat("Connected", stats.connected.toString(), EmeraldGreen)
                        SmallStat("No Answer", stats.noAnswer.toString(), MaterialTheme.colorScheme.error)
                        SmallStat("Busy", stats.busy.toString(), Color(0xFFEA580C))
                        SmallStat("Callbacks", stats.callbacks.toString(), Color(0xFFD97706))
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Date Filters
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedDateFilter == DateFilter.ALL,
                    onClick = { onSelectDateFilter(DateFilter.ALL) },
                    label = { Text("All") }
                )
                FilterChip(
                    selected = selectedDateFilter == DateFilter.TODAY,
                    onClick = { onSelectDateFilter(DateFilter.TODAY) },
                    label = { Text("Today") }
                )
                FilterChip(
                    selected = selectedDateFilter == DateFilter.YESTERDAY,
                    onClick = { onSelectDateFilter(DateFilter.YESTERDAY) },
                    label = { Text("Yesterday") }
                )
                FilterChip(
                    selected = selectedDateFilter == DateFilter.LAST_7_DAYS,
                    onClick = { onSelectDateFilter(DateFilter.LAST_7_DAYS) },
                    label = { Text("7 Days") }
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            if (sessions.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No call history found for this period.",
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(sessions, key = { it.id }) { session ->
                        HistorySessionRow(session)
                    }
                }
            }
        }
    }
}

@Composable
fun SmallStat(label: String, value: String, color: Color = MaterialTheme.colorScheme.onSurface) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(text = value, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = color)
        Text(text = label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
    }
}

@Composable
fun HistorySessionRow(session: CallSession) {
    val timeFormat = SimpleDateFormat("hh:mm a", Locale.getDefault())
    val dateFormat = SimpleDateFormat("dd MMM", Locale.getDefault())
    val timeStr = timeFormat.format(Date(session.startTime))
    val dateStr = dateFormat.format(Date(session.startTime))

    val (badgeColor, badgeText) = when (session.result) {
        CallResult.CONNECTED -> Pair(EmeraldGreen, "✓ Connected")
        CallResult.NO_ANSWER -> Pair(MaterialTheme.colorScheme.error, "No Answer")
        CallResult.BUSY -> Pair(Color(0xFFEA580C), "Busy")
        CallResult.CALLBACK -> Pair(Color(0xFFD97706), "Callback")
        CallResult.SKIPPED -> Pair(Color(0xFF64748B), "Skipped")
        CallResult.OTHER -> Pair(MaterialTheme.colorScheme.primary, "Other")
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "$dateStr, $timeStr",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = session.simUsed,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                Surface(
                    color = badgeColor.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = badgeText,
                        color = badgeColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(4.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = session.phoneNumber,
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp
                )

                if (session.durationSeconds > 0) {
                    val m = session.durationSeconds / 60
                    val s = session.durationSeconds % 60
                    Text(
                        text = "Duration: ${String.format("%02d:%02d", m, s)}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                    )
                }
            }

            if (session.customerName.isNotBlank()) {
                Text(
                    text = session.customerName,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                )
            }

            if (session.notes.isNotBlank()) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Notes: ${session.notes}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.85f)
                )
            }
        }
    }
}
