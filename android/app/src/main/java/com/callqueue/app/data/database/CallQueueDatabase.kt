package com.callqueue.app.data.database

import android.content.Context
import androidx.room.*
import com.callqueue.app.data.dao.CallSessionDao
import com.callqueue.app.data.dao.CallbackDao
import com.callqueue.app.data.dao.CustomerDao
import com.callqueue.app.data.dao.QueueDao
import com.callqueue.app.data.entity.CallSession
import com.callqueue.app.data.entity.CallbackItem
import com.callqueue.app.data.entity.Customer
import com.callqueue.app.data.entity.QueueItem
import com.callqueue.app.domain.model.CallResult
import com.callqueue.app.domain.model.CustomerStatus

class Converters {
    @TypeConverter
    fun fromCustomerStatus(status: CustomerStatus): String = status.name

    @TypeConverter
    fun toCustomerStatus(value: String): CustomerStatus =
        try { CustomerStatus.valueOf(value) } catch (e: Exception) { CustomerStatus.PENDING }

    @TypeConverter
    fun fromCallResult(result: CallResult): String = result.name

    @TypeConverter
    fun toCallResult(value: String): CallResult =
        try { CallResult.valueOf(value) } catch (e: Exception) { CallResult.OTHER }
}

@Database(
    entities = [
        Customer::class,
        QueueItem::class,
        CallSession::class,
        CallbackItem::class
    ],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class CallQueueDatabase : RoomDatabase() {

    abstract fun customerDao(): CustomerDao
    abstract fun queueDao(): QueueDao
    abstract fun callSessionDao(): CallSessionDao
    abstract fun callbackDao(): CallbackDao

    companion object {
        @Volatile
        private var INSTANCE: CallQueueDatabase? = null

        fun getDatabase(context: Context): CallQueueDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    CallQueueDatabase::class.java,
                    "callqueue_local.db"
                ).fallbackToDestructiveMigration().build()
                INSTANCE = instance
                instance
            }
        }
    }
}
