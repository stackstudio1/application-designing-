package com.callqueue.app

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import com.callqueue.app.data.database.CallQueueDatabase
import com.callqueue.app.data.repository.CallQueueRepository
import com.callqueue.app.telecom.CallManager

class CallQueueApp : Application() {

    val database by lazy { CallQueueDatabase.getDatabase(this) }
    val repository by lazy { CallQueueRepository(database) }
    val callManager by lazy { CallManager(this) }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannels()
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channelId = "callqueue_reminders"
            val name = "Customer Callbacks"
            val descriptionText = "Notifications for scheduled customer callbacks"
            val importance = NotificationManager.IMPORTANCE_HIGH
            val channel = NotificationChannel(channelId, name, importance).apply {
                description = descriptionText
            }
            val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }
}
