package com.callqueue.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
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
import com.callqueue.app.data.entity.QueueItemWithCustomer
import com.callqueue.app.domain.model.CustomerStatus
import com.callqueue.app.ui.theme.EmeraldGreen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QueueScreen(
    queueItems: List<QueueItemWithCustomer>,
    onCallItem: (QueueItemWithCustomer) -> Unit,
    onDeleteItem: (Long) -> Unit,
    onClearCompleted: () -> Unit,
    onOpenImport: () -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf<CustomerStatus?>(null) }

    val filteredList = remember(queueItems, searchQuery, selectedFilter) {
        queueItems.filter { item ->
            val matchesQuery = item.customer.phoneNumber.contains(searchQuery) ||
                    item.customer.name.contains(searchQuery, ignoreCase = true)
            val matchesFilter = selectedFilter == null || item.queueItem.status == selectedFilter
            matchesQuery && matchesFilter
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "QUEUE — ${queueItems.size}",
                        fontWeight = FontWeight.Bold
                    )
                },
                actions = {
                    IconButton(onClick = onClearCompleted) {
                        Icon(Icons.Default.CleaningServices, contentDescription = "Clear Completed")
                    }
                    IconButton(onClick = onOpenImport) {
                        Icon(Icons.Default.Add, contentDescription = "Import Numbers")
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
            // Search Bar
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("Search name or phone...") },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Filter Chips
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedFilter == null,
                    onClick = { selectedFilter = null },
                    label = { Text("All (${queueItems.size})") }
                )
                FilterChip(
                    selected = selectedFilter == CustomerStatus.PENDING,
                    onClick = { selectedFilter = CustomerStatus.PENDING },
                    label = { Text("Pending") }
                )
                FilterChip(
                    selected = selectedFilter == CustomerStatus.COMPLETED,
                    onClick = { selectedFilter = CustomerStatus.COMPLETED },
                    label = { Text("Done") }
                )
                FilterChip(
                    selected = selectedFilter == CustomerStatus.CALLBACK,
                    onClick = { selectedFilter = CustomerStatus.CALLBACK },
                    label = { Text("Callback") }
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            if (filteredList.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = if (queueItems.isEmpty()) "No numbers in queue" else "No matching numbers",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                        )
                        if (queueItems.isEmpty()) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Button(onClick = onOpenImport) {
                                Text("Import Numbers")
                            }
                        }
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(filteredList, key = { it.queueItem.id }) { item ->
                        QueueRowItem(
                            item = item,
                            onCall = { onCallItem(item) },
                            onDelete = { onDeleteItem(item.queueItem.id) }
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun QueueRowItem(
    item: QueueItemWithCustomer,
    onCall: () -> Unit,
    onDelete: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            // Position number badge
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .background(MaterialTheme.colorScheme.primaryContainer, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = String.format("%02d", item.queueItem.position),
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
            }

            Spacer(modifier = Modifier.width(12.dp))

            // Details (Phone & Name)
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.customer.phoneNumber,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                if (item.customer.name.isNotBlank()) {
                    Text(
                        text = item.customer.name,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                    )
                }
            }

            // Status Badge
            StatusBadge(status = item.queueItem.status)

            Spacer(modifier = Modifier.width(8.dp))

            // Quick Call Button
            IconButton(
                onClick = onCall,
                colors = IconButtonDefaults.iconButtonColors(contentColor = EmeraldGreen)
            ) {
                Icon(Icons.Default.Phone, contentDescription = "Call")
            }

            // Delete Button
            IconButton(
                onClick = onDelete,
                colors = IconButtonDefaults.iconButtonColors(contentColor = MaterialTheme.colorScheme.error)
            ) {
                Icon(Icons.Default.DeleteOutline, contentDescription = "Delete")
            }
        }
    }
}

@Composable
fun StatusBadge(status: CustomerStatus) {
    val (color, text) = when (status) {
        CustomerStatus.PENDING -> Pair(MaterialTheme.colorScheme.primary, "PENDING")
        CustomerStatus.COMPLETED -> Pair(EmeraldGreen, "COMPLETED")
        CustomerStatus.CALLBACK -> Pair(Color(0xFFD97706), "CALLBACK")
        CustomerStatus.BUSY -> Pair(Color(0xFFEA580C), "BUSY")
        CustomerStatus.NO_ANSWER -> Pair(Color(0xFFDC2626), "NO ANSWER")
        CustomerStatus.SKIPPED -> Pair(Color(0xFF64748B), "SKIPPED")
    }

    Surface(
        color = color.copy(alpha = 0.12f),
        shape = RoundedCornerShape(6.dp)
    ) {
        Text(
            text = text,
            color = color,
            fontWeight = FontWeight.Bold,
            fontSize = 11.sp,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
        )
    }
}
