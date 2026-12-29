package com.callqueue.app.telecom

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.telecom.PhoneAccountHandle
import android.telecom.TelecomManager
import android.telephony.SubscriptionInfo
import android.telephony.SubscriptionManager
import androidx.core.content.ContextCompat
import com.callqueue.app.domain.model.CallingMode
import com.callqueue.app.domain.model.SimSlot

class CallManager(private val context: Context) {

    private val telecomManager = context.getSystemService(Context.TELECOM_SERVICE) as? TelecomManager
    private val subscriptionManager = context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as? SubscriptionManager

    /**
     * Retrieves active SIM subscriptions available on the device.
     */
    @SuppressLint("MissingPermission")
    fun getActiveSimCards(): List<SimCardInfo> {
        val simList = mutableListOf<SimCardInfo>()
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
            return listOf(
                SimCardInfo(slotIndex = 0, displayName = "SIM 1 (Requires permission)", carrierName = "Carrier 1"),
                SimCardInfo(slotIndex = 1, displayName = "SIM 2 (Requires permission)", carrierName = "Carrier 2")
            )
        }

        try {
            val subs: List<SubscriptionInfo>? = subscriptionManager?.activeSubscriptionInfoList
            if (!subs.isNullOrEmpty()) {
                subs.forEach { sub ->
                    simList.add(
                        SimCardInfo(
                            slotIndex = sub.simSlotIndex,
                            displayName = sub.displayName?.toString() ?: "SIM ${sub.simSlotIndex + 1}",
                            carrierName = sub.carrierName?.toString() ?: "Unknown",
                            subscriptionId = sub.subscriptionId
                        )
                    )
                }
            } else {
                simList.add(SimCardInfo(slotIndex = 0, displayName = "SIM 1", carrierName = "Default"))
                simList.add(SimCardInfo(slotIndex = 1, displayName = "SIM 2", carrierName = "Default"))
            }
        } catch (e: Exception) {
            simList.add(SimCardInfo(slotIndex = 0, displayName = "SIM 1", carrierName = "Fallback"))
        }

        return simList
    }

    /**
     * Initiates a phone call to [phoneNumber] using the specified [simSlot] and [callingMode].
     * If [callingMode] is DIRECT and CALL_PHONE permission is granted, uses Intent.ACTION_CALL.
     * Otherwise gracefully falls back to Intent.ACTION_DIAL (Assisted).
     */
    fun placeCall(phoneNumber: String, simSlot: SimSlot, callingMode: CallingMode): CallInitiationResult {
        val cleanPhone = phoneNumber.trim()
        val uri = Uri.parse("tel:${Uri.encode(cleanPhone)}")

        val hasCallPermission = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.CALL_PHONE
        ) == PackageManager.PERMISSION_GRANTED

        val intentAction = if (callingMode == CallingMode.DIRECT && hasCallPermission) {
            Intent.ACTION_CALL
        } else {
            Intent.ACTION_DIAL
        }

        val intent = Intent(intentAction, uri).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }

        // Configure Dual-SIM targeting
        attachSimExtras(intent, simSlot)

        return try {
            context.startActivity(intent)
            CallInitiationResult.Success(
                actionUsed = intentAction,
                simSlot = simSlot,
                isDirectCall = (intentAction == Intent.ACTION_CALL)
            )
        } catch (e: SecurityException) {
            // Fallback to dialer if security exception occurs
            try {
                val fallbackIntent = Intent(Intent.ACTION_DIAL, uri).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                context.startActivity(fallbackIntent)
                CallInitiationResult.FallbackToDialer("Direct call permission denied, opened dialer.")
            } catch (err: Exception) {
                CallInitiationResult.Error("Failed to open dialer: ${err.localizedMessage}")
            }
        } catch (e: Exception) {
            CallInitiationResult.Error("Call failed: ${e.localizedMessage}")
        }
    }

    /**
     * Injects dual-SIM account handles and vendor extras to route through chosen physical SIM.
     */
    @SuppressLint("MissingPermission")
    private fun attachSimExtras(intent: Intent, simSlot: SimSlot) {
        if (simSlot == SimSlot.DEFAULT) return

        val targetSlotIndex = simSlot.slotIndex

        // Standard TelecomManager PhoneAccountHandle (Android 6.0+)
        if (telecomManager != null && ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
            try {
                val callCapableAccounts: List<PhoneAccountHandle>? = telecomManager.callCapablePhoneAccounts
                if (!callCapableAccounts.isNullOrEmpty() && targetSlotIndex < callCapableAccounts.size) {
                    val handle = callCapableAccounts[targetSlotIndex]
                    intent.putExtra(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, handle)
                }
            } catch (e: Exception) {
                // Ignore if call capable accounts access restricted
            }
        }

        // Additional vendor-specific dual SIM extras across major OEMs (Samsung, Xiaomi, MediaTek, Qualcomm)
        intent.putExtra("com.android.phone.extra.slot", targetSlotIndex)
        intent.putExtra("Cdma_SimId", targetSlotIndex)
        intent.putExtra("simSlot", targetSlotIndex)
        intent.putExtra("slot", targetSlotIndex)
        intent.putExtra("sim_index", targetSlotIndex)
    }
}

data class SimCardInfo(
    val slotIndex: Int,
    val displayName: String,
    val carrierName: String,
    val subscriptionId: Int = -1
)

sealed class CallInitiationResult {
    data class Success(val actionUsed: String, val simSlot: SimSlot, val isDirectCall: Boolean) : CallInitiationResult()
    data class FallbackToDialer(val message: String) : CallInitiationResult()
    data class Error(val message: String) : CallInitiationResult()
}
