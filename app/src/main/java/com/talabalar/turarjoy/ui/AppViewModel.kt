package com.talabalar.turarjoy.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.talabalar.turarjoy.BuildConfig
import com.talabalar.turarjoy.data.Attendance
import com.talabalar.turarjoy.data.Backend
import com.talabalar.turarjoy.data.BackendException
import com.talabalar.turarjoy.data.LocationProvider
import com.talabalar.turarjoy.data.PrefsSessionStore
import com.talabalar.turarjoy.data.Residence
import com.talabalar.turarjoy.data.ServiceRequest
import com.talabalar.turarjoy.data.errorText
import com.talabalar.turarjoy.data.isFake
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

data class UiState(
    val loggedIn: Boolean,
    val busy: Boolean = false,
    val loaded: Boolean = false,
    val residence: Residence? = null,
    val history: List<Attendance> = emptyList(),
    val requests: List<ServiceRequest> = emptyList(),
    val error: String? = null,
)

class AppViewModel(app: Application) : AndroidViewModel(app) {
    private val backend = Backend(BuildConfig.SUPABASE_URL, BuildConfig.SUPABASE_ANON_KEY, PrefsSessionStore(app))
    private val location = LocationProvider(app)
    private val _state = MutableStateFlow(UiState(loggedIn = backend.isLoggedIn))
    val state = _state.asStateFlow()
    private var job: Job? = null

    init {
        if (_state.value.loggedIn) refresh()
    }

    fun login(email: String, password: String) = work {
        io { backend.login(email.trim(), password) }
        _state.update { it.copy(loggedIn = true) }
        load()
    }

    fun refresh() = work { load() }

    fun submitRequest(category: String, text: String, onSent: () -> Unit) = work {
        io { backend.submitRequest(category, text) }
        onSent()
        load()
    }

    fun logout() {
        job?.cancel()
        _state.value = UiState(loggedIn = false)
        viewModelScope.launch { io { backend.logout() } }
    }

    fun onPermissionResult() {
        if (location.hasPermission()) checkIn()
        else _state.update { it.copy(error = "Davomat uchun joylashuvga ruxsat kerak. Uni telefon sozlamalarida yoqing.") }
    }

    private fun checkIn() = work {
        val place = location.current()
        if (place == null) {
            _state.update { it.copy(error = "Joylashuv aniqlanmadi. GPS yoqilganini tekshiring.") }
            return@work
        }
        io { backend.checkIn(place.latitude, place.longitude, place.accuracy, place.isFake) }
        load()
    }

    private suspend fun load() {
        val (residence, history, requests) = io { Triple(backend.residence(), backend.history(), backend.requests()) }
        _state.update {
            if (it.loggedIn) it.copy(loaded = true, residence = residence, history = history, requests = requests) else it
        }
    }

    private fun work(block: suspend () -> Unit) {
        if (job?.isActive == true) return
        _state.update { it.copy(busy = true, error = null) }
        job = viewModelScope.launch {
            try {
                block()
                _state.update { it.copy(busy = false) }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                val expired = (e as? BackendException)?.code == Backend.SESSION_EXPIRED
                if (expired) _state.value = UiState(loggedIn = false, error = errorText(e))
                else _state.update { it.copy(busy = false, error = errorText(e)) }
            }
        }
    }

    private suspend fun <T> io(block: () -> T): T = withContext(Dispatchers.IO) { block() }
}
