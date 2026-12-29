package com.callqueue.app.telecom

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow

object CallEventBus {
    private val _callEndedEvents = MutableSharedFlow<Long>(extraBufferCapacity = 5)
    val callEndedEvents: SharedFlow<Long> = _callEndedEvents.asSharedFlow()

    private var wasCallActive = false
    private var callStartTime = 0L

    fun notifyCallStarted() {
        wasCallActive = true
        callStartTime = System.currentTimeMillis()
    }

    fun notifyCallEnded() {
        if (wasCallActive) {
            val duration = (System.currentTimeMillis() - callStartTime) / 1000
            wasCallActive = false
            _callEndedEvents.tryEmit(duration)
        }
    }

    fun isCallActive(): Boolean = wasCallActive
}

class CallStateReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action != TelephonyManager.ACTION_PHONE_STATE_CHANGED) return

        val stateStr = intent.getStringExtra(TelephonyManager.EXTRA_STATE) ?: return

        when (stateStr) {
            TelephonyManager.EXTRA_STATE_OFFHOOK -> {
                // Call was answered or outgoing call is off-hook
                CallEventBus.notifyCallStarted()
            }
            TelephonyManager.EXTRA_STATE_IDLE -> {
                // Phone is back to idle state -> Call ended!
                CallEventBus.notifyCallEnded()
            }
            TelephonyManager.EXTRA_STATE_RINGING -> {
                // Incoming ring (or outgoing ring on some devices)
            }
        }
    }
}
