package com.callqueue.app.data.dao

import androidx.room.*
import com.callqueue.app.data.entity.Customer
import com.callqueue.app.domain.model.CustomerStatus
import kotlinx.coroutines.flow.Flow

@Dao
interface CustomerDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: Customer): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomers(customers: List<Customer>): List<Long>

    @Update
    suspend fun updateCustomer(customer: Customer)

    @Query("SELECT * FROM customers WHERE id = :id")
    suspend fun getCustomerById(id: Long): Customer?

    @Query("SELECT * FROM customers WHERE phoneNumber = :phone LIMIT 1")
    suspend fun getCustomerByPhone(phone: String): Customer?

    @Query("UPDATE customers SET status = :status, updatedAt = :updatedAt WHERE id = :id")
    suspend fun updateCustomerStatus(id: Long, status: CustomerStatus, updatedAt: Long = System.currentTimeMillis())

    @Query("UPDATE customers SET totalCalls = totalCalls + 1, notes = :notes, updatedAt = :updatedAt WHERE id = :id")
    suspend fun recordCustomerCall(id: Long, notes: String, updatedAt: Long = System.currentTimeMillis())

    @Query("SELECT * FROM customers ORDER BY id DESC")
    fun getAllCustomers(): Flow<List<Customer>>

    @Query("DELETE FROM customers")
    suspend fun deleteAllCustomers()
}
