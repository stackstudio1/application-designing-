package com.callqueue.app.data.dao

import androidx.room.*
import com.callqueue.app.data.entity.QueueItem
import com.callqueue.app.data.entity.QueueItemWithCustomer
import com.callqueue.app.domain.model.CustomerStatus
import kotlinx.coroutines.flow.Flow

@Dao
interface QueueDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQueueItem(item: QueueItem): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQueueItems(items: List<QueueItem>)

    @Update
    suspend fun updateQueueItem(item: QueueItem)

    @Query("UPDATE queue_items SET status = :status WHERE id = :id")
    suspend fun updateStatus(id: Long, status: CustomerStatus)

    @Transaction
    @Query("SELECT * FROM queue_items ORDER BY position ASC")
    fun getAllQueueItemsWithCustomer(): Flow<List<QueueItemWithCustomer>>

    @Transaction
    @Query("SELECT * FROM queue_items WHERE status = 'PENDING' ORDER BY position ASC LIMIT 1")
    suspend fun getNextPendingItem(): QueueItemWithCustomer?

    @Transaction
    @Query("SELECT * FROM queue_items WHERE id = :id")
    suspend fun getQueueItemWithCustomerById(id: Long): QueueItemWithCustomer?

    @Query("SELECT COUNT(*) FROM queue_items")
    fun getTotalQueueCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM queue_items WHERE status = 'COMPLETED'")
    fun getCompletedQueueCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM queue_items WHERE status = 'PENDING'")
    fun getRemainingQueueCount(): Flow<Int>

    @Query("SELECT COALESCE(MAX(position), 0) FROM queue_items")
    suspend fun getMaxPosition(): Int

    @Query("DELETE FROM queue_items WHERE id = :id")
    suspend fun deleteQueueItem(id: Long)

    @Query("DELETE FROM queue_items WHERE status = 'COMPLETED'")
    suspend fun clearCompleted()

    @Query("DELETE FROM queue_items")
    suspend fun clearQueue()
}
