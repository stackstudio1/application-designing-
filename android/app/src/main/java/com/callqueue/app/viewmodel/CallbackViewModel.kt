package com.callqueue.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.callqueue.app.CallQueueApp
import com.callqueue.app.data.entity.CallbackItem
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class CallbackViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as CallQueueApp
    private val repository = app.repository

    val pendingCallbacks: StateFlow<List<CallbackItem>> = repository.pendingCallbacks
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun markCompleted(id: Long) {
        viewModelScope.launch {
            repository.completeCallback(id)
        }
    }
}
