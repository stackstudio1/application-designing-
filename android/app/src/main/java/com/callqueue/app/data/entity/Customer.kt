package com.callqueue.app.data.entity

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import com.callqueue.app.domain.model.CustomerStatus

@Entity(
    tableName = "customers",
    indices = [Index(value = ["phoneNumber"], unique = false)]
)
data class Customer(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String = "",
    val phoneNumber: String,
    val status: CustomerStatus = CustomerStatus.PENDING,
    val notes: String = "",
    val totalCalls: Int = 0,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)
