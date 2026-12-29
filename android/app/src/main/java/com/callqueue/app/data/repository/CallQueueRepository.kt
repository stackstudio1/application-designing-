package com.callqueue.app.data.repository

import com.callqueue.app.data.database.CallQueueDatabase
import com.callqueue.app.data.entity.CallSession
import com.callqueue.app.data.entity.CallbackItem
import com.callqueue.app.data.entity.Customer
import com.callqueue.app.data.entity.QueueItem
import com.callqueue.app.data.entity.QueueItemWithCustomer
import com.callqueue.app.domain.model.CallResult
import com.callqueue.app.domain.model.CustomerStatus
import kotlinx.coroutines.flow.Flow
import java.util.Calendar

class CallQueueRepository(private val db: CallQueueDatabase) {

    private val customerDao = db.customerDao()
    private val queueDao = db.queueDao()
    private val callSessionDao = db.callSessionDao()
    private val callbackDao = db.callbackDao()

    val allQueueItems: Flow<List<QueueItemWithCustomer>> = queueDao.getAllQueueItemsWithCustomer()
    val totalCount: Flow<Int> = queueDao.getTotalQueueCount()
    val completedCount: Flow<Int> = queueDao.getCompletedQueueCount()
    val remainingCount: Flow<Int> = queueDao.getRemainingQueueCount()

    val allSessions: Flow<List<CallSession>> = callSessionDao.getAllSessions()
    val pendingCallbacks: Flow<List<CallbackItem>> = callbackDao.getPendingCallbacks()

    suspend fun getNextPendingItem(): QueueItemWithCustomer? {
        return queueDao.getNextPendingItem()
    }

    suspend fun importNumbers(entries: List<Pair<String, String>>): Int {
        var currentMaxPos = queueDao.getMaxPosition()
        var addedCount = 0

        for ((name, phone) in entries) {
            // Check if customer already exists or create new
            val existing = customerDao.getCustomerByPhone(phone)
            val customerId = existing?.id ?: customerDao.insertCustomer(
                Customer(
                    name = name.ifBlank { "Customer #${currentMaxPos + 1}" },
                    phoneNumber = phone,
                    status = CustomerStatus.PENDING
                )
            )

            currentMaxPos++
            queueDao.insertQueueItem(
                QueueItem(
                    customerId = customerId,
                    position = currentMaxPos,
                    status = CustomerStatus.PENDING
                )
            )
            addedCount++
        }
        return addedCount
    }

    suspend fun updateQueueItemStatus(queueItemId: Long, customerId: Long, status: CustomerStatus) {
        queueDao.updateStatus(queueItemId, status)
        customerDao.updateCustomerStatus(customerId, status)
    }

    suspend fun recordCallFinished(
        queueItemId: Long,
        customerId: Long,
        customerName: String,
        phoneNumber: String,
        startTime: Long,
        endTime: Long,
        durationSeconds: Long,
        result: CallResult,
        notes: String,
        simUsed: String,
        callbackDate: String? = null,
        callbackTime: String? = null,
        callbackEpochMillis: Long? = null
    ) {
        // 1. Insert CallSession
        callSessionDao.insertCallSession(
            CallSession(
                customerId = customerId,
                customerName = customerName,
                phoneNumber = phoneNumber,
                startTime = startTime,
                endTime = endTime,
                durationSeconds = durationSeconds,
                result = result,
                notes = notes,
                simUsed = simUsed
            )
        )

        // 2. Map CallResult to CustomerStatus
        val newStatus = when (result) {
            CallResult.CONNECTED -> CustomerStatus.COMPLETED
            CallResult.NO_ANSWER -> CustomerStatus.NO_ANSWER
            CallResult.BUSY -> CustomerStatus.BUSY
            CallResult.CALLBACK -> CustomerStatus.CALLBACK
            CallResult.SKIPPED -> CustomerStatus.SKIPPED
            CallResult.OTHER -> CustomerStatus.COMPLETED
        }

        // 3. Update queue item and customer
        queueDao.updateStatus(queueItemId, newStatus)
        customerDao.recordCustomerCall(customerId, notes)
        customerDao.updateCustomerStatus(customerId, newStatus)

        // 4. Save callback if applicable
        if (result == CallResult.CALLBACK && callbackEpochMillis != null && callbackDate != null && callbackTime != null) {
            callbackDao.insertCallback(
                CallbackItem(
                    customerId = customerId,
                    customerName = customerName,
                    phoneNumber = phoneNumber,
                    scheduledEpochMillis = callbackEpochMillis,
                    dateDisplay = callbackDate,
                    timeDisplay = callbackTime,
                    notes = notes
                )
            )
        }
    }

    suspend fun deleteQueueItem(id: Long) {
        queueDao.deleteQueueItem(id)
    }

    suspend fun clearCompleted() {
        queueDao.clearCompleted()
    }

    suspend fun completeCallback(id: Long) {
        callbackDao.markCompleted(id)
    }

    suspend fun deleteAllData() {
        queueDao.clearQueue()
        customerDao.deleteAllCustomers()
        callSessionDao.clearAllSessions()
        callbackDao.clearAllCallbacks()
    }

    fun getTodayStartEpoch(): Long {
        val cal = Calendar.getInstance()
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis
    }
}
