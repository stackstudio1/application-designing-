package com.callqueue.app.data.entity

import androidx.room.Embedded
import androidx.room.Relation

data class QueueItemWithCustomer(
    @Embedded val queueItem: QueueItem,
    @Relation(
        parentColumn = "customerId",
        entityColumn = "id"
    )
    val customer: Customer
)
