package com.callqueue.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.callqueue.app.CallQueueApp
import com.callqueue.app.data.entity.CallSession
import com.callqueue.app.domain.model.CallResult
import kotlinx.coroutines.flow.*
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

enum class DateFilter {
    ALL,
    TODAY,
    YESTERDAY,
    LAST_7_DAYS
}

data class TelecallerStats(
    val totalCalls: Int = 0,
    val connected: Int = 0,
    val noAnswer: Int = 0,
    val busy: Int = 0,
    val callbacks: Int = 0,
    val connectionRate: Double = 0.0
)

class HistoryViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as CallQueueApp
    private val repository = app.repository

    private val _dateFilter = MutableStateFlow(DateFilter.ALL)
    val dateFilter: StateFlow<DateFilter> = _dateFilter.asStateFlow()

    private val _resultFilter = MutableStateFlow<CallResult?>(null)
    val resultFilter: StateFlow<CallResult?> = _resultFilter.asStateFlow()

    val filteredSessions: StateFlow<List<CallSession>> = combine(
        repository.allSessions,
        _dateFilter,
        _resultFilter
    ) { sessions, dateFilter, resultFilter ->
        val now = Calendar.getInstance()

        sessions.filter { session ->
            val matchesDate = when (dateFilter) {
                DateFilter.ALL -> true
                DateFilter.TODAY -> {
                    val startOfDay = getStartOfDay(0)
                    session.startTime >= startOfDay
                }
                DateFilter.YESTERDAY -> {
                    val startOfYesterday = getStartOfDay(-1)
                    val endOfYesterday = getStartOfDay(0)
                    session.startTime in startOfYesterday until endOfYesterday
                }
                DateFilter.LAST_7_DAYS -> {
                    val sevenDaysAgo = getStartOfDay(-7)
                    session.startTime >= sevenDaysAgo
                }
            }

            val matchesResult = resultFilter == null || session.result == resultFilter

            matchesDate && matchesResult
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val todayStats: StateFlow<TelecallerStats> = repository.allSessions.map { sessions ->
        val startOfToday = getStartOfDay(0)
        val todaySessions = sessions.filter { it.startTime >= startOfToday }

        val total = todaySessions.size
        val connected = todaySessions.count { it.result == CallResult.CONNECTED }
        val noAnswer = todaySessions.count { it.result == CallResult.NO_ANSWER }
        val busy = todaySessions.count { it.result == CallResult.BUSY }
        val callbacks = todaySessions.count { it.result == CallResult.CALLBACK }

        val rate = if (total > 0) (connected.toDouble() / total.toDouble()) * 100.0 else 0.0

        TelecallerStats(
            totalCalls = total,
            connected = connected,
            noAnswer = noAnswer,
            busy = busy,
            callbacks = callbacks,
            connectionRate = rate
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), TelecallerStats())

    fun setDateFilter(filter: DateFilter) {
        _dateFilter.value = filter
    }

    fun setResultFilter(result: CallResult?) {
        _resultFilter.value = result
    }

    fun generateCsvExport(sessions: List<CallSession>): String {
        val sb = StringBuilder()
        sb.append("ID,Date,Time,Customer Name,Phone Number,Result,Duration (Seconds),Notes,SIM Used\n")

        val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val timeFormat = SimpleDateFormat("HH:mm:ss", Locale.getDefault())

        sessions.forEach { s ->
            val dateStr = dateFormat.format(Date(s.startTime))
            val timeStr = timeFormat.format(Date(s.startTime))
            val cleanNotes = s.notes.replace("\"", "\"\"")
            sb.append("${s.id},$dateStr,$timeStr,\"${s.customerName}\",${s.phoneNumber},${s.result},${s.durationSeconds},\"$cleanNotes\",${s.simUsed}\n")
        }

        return sb.toString()
    }

    private fun getStartOfDay(dayOffset: Int): Long {
        val cal = Calendar.getInstance()
        cal.add(Calendar.DAY_OF_YEAR, dayOffset)
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis
    }
}
