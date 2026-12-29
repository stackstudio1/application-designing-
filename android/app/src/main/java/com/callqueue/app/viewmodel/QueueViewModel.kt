package com.callqueue.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.callqueue.app.CallQueueApp
import com.callqueue.app.data.entity.QueueItemWithCustomer
import com.callqueue.app.domain.model.CallResult
import com.callqueue.app.domain.model.CallState
import com.callqueue.app.domain.model.CallingMode
import com.callqueue.app.domain.model.CustomerStatus
import com.callqueue.app.domain.model.SimSlot
import com.callqueue.app.telecom.CallEventBus
import com.callqueue.app.telecom.CallInitiationResult
import com.callqueue.app.util.CsvParser
import com.callqueue.app.util.PhoneNumberValidator
import com.callqueue.app.util.ValidationReport
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.util.Calendar

class QueueViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as CallQueueApp
    private val repository = app.repository
    private val callManager = app.callManager

    val allQueueItems = repository.allQueueItems
    val totalCount = repository.totalCount
    val completedCount = repository.completedCount
    val remainingCount = repository.remainingCount

    private val _currentCustomer = MutableStateFlow<QueueItemWithCustomer?>(null)
    val currentCustomer: StateFlow<QueueItemWithCustomer?> = _currentCustomer.asStateFlow()

    private val _isQueuePaused = MutableStateFlow(false)
    val isQueuePaused: StateFlow<Boolean> = _isQueuePaused.asStateFlow()

    private val _callState = MutableStateFlow(CallState.IDLE)
    val callState: StateFlow<CallState> = _callState.asStateFlow()

    private val _callDuration = MutableStateFlow(0L)
    val callDuration: StateFlow<Long> = _callDuration.asStateFlow()

    private val _showResultDialog = MutableStateFlow(false)
    val showResultDialog: StateFlow<Boolean> = _showResultDialog.asStateFlow()

    private val _userMessage = MutableSharedFlow<String>(extraBufferCapacity = 5)
    val userMessage: SharedFlow<String> = _userMessage.asSharedFlow()

    private var callTimerJob: Job? = null
    private var callStartTime = 0L

    init {
        // Load the first pending customer on startup
        refreshNextCustomer()

        // Listen to telephony call-ended events
        viewModelScope.launch {
            CallEventBus.callEndedEvents.collect { duration ->
                if (_callState.value == CallState.ACTIVE || _callState.value == CallState.DIALING) {
                    onCallTerminated(duration)
                }
            }
        }
    }

    fun refreshNextCustomer() {
        viewModelScope.launch {
            val next = repository.getNextPendingItem()
            _currentCustomer.value = next
        }
    }

    fun toggleQueuePause() {
        _isQueuePaused.value = !_isQueuePaused.value
    }

    fun initiateCall(simSlot: SimSlot = SimSlot.SIM_1, callingMode: CallingMode = CallingMode.ASSISTED) {
        val customer = _currentCustomer.value ?: run {
            _userMessage.tryEmit("No customer available in queue.")
            return
        }

        _callState.value = CallState.DIALING
        _callDuration.value = 0L
        callStartTime = System.currentTimeMillis()

        // Call the Telecom manager
        val result = callManager.placeCall(
            phoneNumber = customer.customer.phoneNumber,
            simSlot = simSlot,
            callingMode = callingMode
        )

        when (result) {
            is CallInitiationResult.Success -> {
                _callState.value = CallState.ACTIVE
                startDurationTimer()
                CallEventBus.notifyCallStarted()
            }
            is CallInitiationResult.FallbackToDialer -> {
                _callState.value = CallState.ACTIVE
                startDurationTimer()
                _userMessage.tryEmit(result.message)
            }
            is CallInitiationResult.Error -> {
                _callState.value = CallState.IDLE
                _userMessage.tryEmit(result.message)
            }
        }
    }

    private fun startDurationTimer() {
        callTimerJob?.cancel()
        callTimerJob = viewModelScope.launch {
            while (_callState.value == CallState.ACTIVE) {
                delay(1000)
                _callDuration.value++
            }
        }
    }

    fun endCallManually() {
        callTimerJob?.cancel()
        val duration = _callDuration.value
        onCallTerminated(duration)
    }

    private fun onCallTerminated(duration: Long) {
        _callState.value = CallState.ENDED
        callTimerJob?.cancel()
        _callDuration.value = duration
        _showResultDialog.value = true
    }

    fun dismissResultDialog() {
        _showResultDialog.value = false
        _callState.value = CallState.IDLE
    }

    fun saveCallResult(
        result: CallResult,
        notes: String,
        simUsed: String = "SIM 1",
        callbackDate: String? = null,
        callbackTime: String? = null,
        callbackEpoch: Long? = null
    ) {
        val current = _currentCustomer.value ?: return

        viewModelScope.launch {
            repository.recordCallFinished(
                queueItemId = current.queueItem.id,
                customerId = current.customer.id,
                customerName = current.customer.name,
                phoneNumber = current.customer.phoneNumber,
                startTime = callStartTime,
                endTime = System.currentTimeMillis(),
                durationSeconds = _callDuration.value,
                result = result,
                notes = notes,
                simUsed = simUsed,
                callbackDate = callbackDate,
                callbackTime = callbackTime,
                callbackEpochMillis = callbackEpoch
            )

            _showResultDialog.value = false
            _callState.value = CallState.IDLE
            _callDuration.value = 0L

            // Move to next pending customer automatically
            refreshNextCustomer()
        }
    }

    fun skipCurrentCustomer() {
        val current = _currentCustomer.value ?: return
        viewModelScope.launch {
            repository.updateQueueItemStatus(
                current.queueItem.id,
                current.customer.id,
                CustomerStatus.SKIPPED
            )
            refreshNextCustomer()
        }
    }

    fun deleteItem(queueItemId: Long) {
        viewModelScope.launch {
            repository.deleteQueueItem(queueItemId)
            if (_currentCustomer.value?.queueItem?.id == queueItemId) {
                refreshNextCustomer()
            }
        }
    }

    fun clearCompleted() {
        viewModelScope.launch {
            repository.clearCompleted()
            refreshNextCustomer()
        }
    }

    fun validateRawInput(rawText: String): ValidationReport {
        val parsed = CsvParser.parse(rawText)
        return PhoneNumberValidator.validateList(parsed)
    }

    fun importValidatedNumbers(report: ValidationReport, onComplete: (Int) -> Unit) {
        viewModelScope.launch {
            val validPairs = report.validNumbers.map { Pair(it.name, it.normalizedPhone) }
            val count = repository.importNumbers(validPairs)
            refreshNextCustomer()
            onComplete(count)
        }
    }
}
