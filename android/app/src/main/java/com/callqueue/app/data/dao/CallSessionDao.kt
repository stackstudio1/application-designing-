package com.callqueue.app.data.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.callqueue.app.data.entity.CallSession
import kotlinx.coroutines.flow.Flow

@Dao
interface CallSessionDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCallSession(session: CallSession): Long

    @Query("SELECT * FROM call_sessions ORDER BY startTime DESC")
    fun getAllSessions(): Flow<List<CallSession>>

    @Query("SELECT * FROM call_sessions WHERE startTime >= :startOfDay ORDER BY startTime DESC")
    fun getSessionsFrom(startOfDay: Long): Flow<List<CallSession>>

    @Query("SELECT * FROM call_sessions WHERE customerId = :customerId ORDER BY startTime DESC")
    fun getSessionsForCustomer(customerId: Long): Flow<List<CallSession>>

    @Query("SELECT COUNT(*) FROM call_sessions WHERE startTime >= :startOfDay")
    fun getTodayCallCount(startOfDay: Long): Flow<Int>

    @Query("SELECT COUNT(*) FROM call_sessions WHERE result = 'CONNECTED' AND startTime >= :startOfDay")
    fun getTodayConnectedCount(startOfDay: Long): Flow<Int>

    @Query("DELETE FROM call_sessions")
    suspend fun clearAllSessions()
}
