package com.callqueue.app.viewmodel

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.callqueue.app.CallQueueApp
import com.callqueue.app.domain.model.CallingMode
import com.callqueue.app.domain.model.SimSlot
import com.callqueue.app.telecom.SimCardInfo
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class SettingsViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as CallQueueApp
    private val repository = app.repository
    private val callManager = app.callManager
    private val prefs = application.getSharedPreferences("callqueue_settings", Context.MODE_PRIVATE)

    private val _selectedSimSlot = MutableStateFlow(
        try {
            SimSlot.valueOf(prefs.getString("selected_sim", SimSlot.SIM_1.name) ?: SimSlot.SIM_1.name)
        } catch (e: Exception) {
            SimSlot.SIM_1
        }
    )
    val selectedSimSlot: StateFlow<SimSlot> = _selectedSimSlot.asStateFlow()

    private val _sim1Label = MutableStateFlow(prefs.getString("sim1_label", "SIM 1 (Company SIM)") ?: "SIM 1 (Company SIM)")
    val sim1Label: StateFlow<String> = _sim1Label.asStateFlow()

    private val _sim2Label = MutableStateFlow(prefs.getString("sim2_label", "SIM 2 (Personal SIM)") ?: "SIM 2 (Personal SIM)")
    val sim2Label: StateFlow<String> = _sim2Label.asStateFlow()

    private val _callingMode = MutableStateFlow(
        try {
            CallingMode.valueOf(prefs.getString("calling_mode", CallingMode.ASSISTED.name) ?: CallingMode.ASSISTED.name)
        } catch (e: Exception) {
            CallingMode.ASSISTED
        }
    )
    val callingMode: StateFlow<CallingMode> = _callingMode.asStateFlow()

    private val _confirmBeforeCall = MutableStateFlow(prefs.getBoolean("confirm_before_call", true))
    val confirmBeforeCall: StateFlow<Boolean> = _confirmBeforeCall.asStateFlow()

    private val _autoMoveToNext = MutableStateFlow(prefs.getBoolean("auto_move_to_next", true))
    val autoMoveToNext: StateFlow<Boolean> = _autoMoveToNext.asStateFlow()

    private val _activeSimCards = MutableStateFlow<List<SimCardInfo>>(emptyList())
    val activeSimCards: StateFlow<List<SimCardInfo>> = _activeSimCards.asStateFlow()

    init {
        loadSimCards()
    }

    fun loadSimCards() {
        _activeSimCards.value = callManager.getActiveSimCards()
    }

    fun setSelectedSim(slot: SimSlot) {
        _selectedSimSlot.value = slot
        prefs.edit().putString("selected_sim", slot.name).apply()
    }

    fun setSim1Label(label: String) {
        _sim1Label.value = label
        prefs.edit().putString("sim1_label", label).apply()
    }

    fun setSim2Label(label: String) {
        _sim2Label.value = label
        prefs.edit().putString("sim2_label", label).apply()
    }

    fun setCallingMode(mode: CallingMode) {
        _callingMode.value = mode
        prefs.edit().putString("calling_mode", mode.name).apply()
    }

    fun setConfirmBeforeCall(enabled: Boolean) {
        _confirmBeforeCall.value = enabled
        prefs.edit().putBoolean("confirm_before_call", enabled).apply()
    }

    fun setAutoMoveToNext(enabled: Boolean) {
        _autoMoveToNext.value = enabled
        prefs.edit().putBoolean("auto_move_to_next", enabled).apply()
    }

    fun deleteAllData(onComplete: () -> Unit) {
        viewModelScope.launch {
            repository.deleteAllData()
            onComplete()
        }
    }
}
