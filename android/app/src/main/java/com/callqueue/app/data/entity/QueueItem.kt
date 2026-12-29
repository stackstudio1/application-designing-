package com.callqueue.app.data.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey
import com.callqueue.app.domain.model.CustomerStatus

@Entity(
    tableName = "queue_items",
    foreignKeys = [
        ForeignKey(
            entity = Customer::class,
            parentColumns = ["id"],
            childColumns = ["customerId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [
        Index(value = ["customerId"]),
        Index(value = ["position"])
    ]
)
data class QueueItem(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val customerId: Long,
    val position: Int,
    val status: CustomerStatus = CustomerStatus.PENDING,
    val addedAt: Long = System.currentTimeMillis()
)
