package com.callqueue.app.data.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey
import com.callqueue.app.domain.model.CallResult

@Entity(
    tableName = "call_sessions",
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
        Index(value = ["startTime"])
    ]
)
data class CallSession(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val customerId: Long,
    val customerName: String = "",
    val phoneNumber: String,
    val startTime: Long,
    val endTime: Long,
    val durationSeconds: Long = 0,
    val result: CallResult,
    val notes: String = "",
    val simUsed: String = "SIM 1"
)
