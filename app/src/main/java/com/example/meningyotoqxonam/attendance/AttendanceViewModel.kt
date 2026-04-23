package com.example.meningyotoqxonam.attendance

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface CheckStatus {
    data object Idle : CheckStatus
    data object Checking : CheckStatus
    data object NoPermission : CheckStatus
    data object LocationUnavailable : CheckStatus
    data class Done(val record: AttendanceRecord) : CheckStatus
}

data class AttendanceUiState(
    val status: CheckStatus = CheckStatus.Idle,
    val today: AttendanceRecord? = null,
    val history: List<AttendanceRecord> = emptyList()
)

class AttendanceViewModel(app: Application) : AndroidViewModel(app) {

    private val store = AttendanceStore(app)
    private val locationProvider = LocationProvider(app)

    private val _state = MutableStateFlow(
        AttendanceUiState(
            today = store.todayRecord(),
            history = store.loadAll()
        )
    )
    val state: StateFlow<AttendanceUiState> = _state.asStateFlow()

    fun refresh() {
        _state.value = _state.value.copy(
            today = store.todayRecord(),
            history = store.loadAll()
        )
    }

    fun checkAttendance() {
        if (!locationProvider.hasPermission()) {
            _state.value = _state.value.copy(status = CheckStatus.NoPermission)
            return
        }
        _state.value = _state.value.copy(status = CheckStatus.Checking)

        viewModelScope.launch {
            val location = locationProvider.getCurrentLocation()
            if (location == null) {
                _state.value = _state.value.copy(status = CheckStatus.LocationUnavailable)
                return@launch
            }

            val distance = GeoUtils.distanceMeters(
                location.latitude,
                location.longitude,
                DormitoryConfig.LATITUDE,
                DormitoryConfig.LONGITUDE
            )
            val present = distance <= DormitoryConfig.RADIUS_METERS

            val record = AttendanceRecord(
                date = AttendanceStore.todayDate(),
                present = present,
                distanceMeters = distance,
                timestampMillis = System.currentTimeMillis()
            )
            store.saveRecord(record)

            _state.value = AttendanceUiState(
                status = CheckStatus.Done(record),
                today = record,
                history = store.loadAll()
            )
        }
    }

    fun resetStatus() {
        _state.value = _state.value.copy(status = CheckStatus.Idle)
    }

    fun clearHistory() {
        store.clearAll()
        _state.value = AttendanceUiState(
            status = CheckStatus.Idle,
            today = null,
            history = emptyList()
        )
    }
}
