package com.callqueue.app.data.dao

import androidx.room.*
import com.callqueue.app.data.entity.CallbackItem
import kotlinx.coroutines.flow.Flow

@Dao
interface CallbackDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCallback(callback: CallbackItem): Long

    @Update
    suspend fun updateCallback(callback: CallbackItem)

    @Query("SELECT * FROM callbacks WHERE isCompleted = 0 ORDER BY scheduledEpochMillis ASC")
    fun getPendingCallbacks(): Flow<List<CallbackItem>>

    @Query("SELECT * FROM callbacks ORDER BY scheduledEpochMillis DESC")
    fun getAllCallbacks(): Flow<List<CallbackItem>>

    @Query("UPDATE callbacks SET isCompleted = 1 WHERE id = :id")
    suspend fun markCompleted(id: Long)

    @Query("DELETE FROM callbacks WHERE id = :id")
    suspend fun deleteCallback(id: Long)

    @Query("DELETE FROM callbacks")
    suspend fun clearAllCallbacks()
}
