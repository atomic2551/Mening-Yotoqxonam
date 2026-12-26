package com.talabalar.turarjoy.ui

import android.app.Application
import android.content.Context
import android.net.Uri
import androidx.core.content.edit
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.talabalar.turarjoy.BuildConfig
import com.talabalar.turarjoy.data.Attendance
import com.talabalar.turarjoy.data.Backend
import com.talabalar.turarjoy.data.BackendException
import com.talabalar.turarjoy.data.Charge
import com.talabalar.turarjoy.data.Charges
import com.talabalar.turarjoy.data.Duty
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.data.LocationProvider
import com.talabalar.turarjoy.data.Notice
import com.talabalar.turarjoy.data.Overview
import com.talabalar.turarjoy.data.PrefsSessionStore
import com.talabalar.turarjoy.data.Resident
import com.talabalar.turarjoy.data.RoomScore
import com.talabalar.turarjoy.data.ScoreInput
import com.talabalar.turarjoy.data.ServiceRequest
import com.talabalar.turarjoy.data.encodePhoto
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

enum class Screen { Home, Payments, Notices, Profile, Floors, Residents, Attendance, CheckIn, Duties, Cleanliness, Requests }

/** Ro'yxat null bo'lsa, hali yuklanmagan. */
data class UiState(
    val loggedIn: Boolean,
    val dark: Boolean? = null,
    val loading: Boolean = false,
    val busy: Boolean = false,
    val error: String? = null,
    val message: String? = null,
    val photo: String? = null,
    val home: Home? = null,
    val overview: Overview? = null,
    val residents: List<Resident>? = null,
    val charges: Charges? = null,
    val duties: List<Duty>? = null,
    val rooms: List<RoomScore>? = null,
    val requests: List<ServiceRequest>? = null,
    val notices: List<Notice>? = null,
    val history: List<Attendance>? = null,
)

class AppViewModel(app: Application) : AndroidViewModel(app) {
    private val backend = Backend(BuildConfig.SUPABASE_URL, BuildConfig.SUPABASE_ANON_KEY, PrefsSessionStore(app))
    private val location = LocationProvider(app)
    private val settings = app.getSharedPreferences("settings", Context.MODE_PRIVATE)
    private val _state = MutableStateFlow(
        UiState(loggedIn = backend.isLoggedIn, dark = if (settings.contains("dark")) settings.getBoolean("dark", false) else null),
    )
    val state = _state.asStateFlow()
    private var screen = Screen.Home
    private var loadJob: Job? = null
    private var actionJob: Job? = null

    fun login(email: String, password: String) = act(success = null, reload = false) {
        backend.dormitoryId = null
        // Faqat sinov versiyasida: "admin" yozilsa, lokal demo hisob tushuniladi.
        val address = email.trim().let { if (BuildConfig.DEBUG && '@' !in it) "$it@yotoqxona.test" else it }
        io { backend.login(address, password) }
        _state.update { it.copy(loggedIn = true) }
    }

    fun logout() {
        loadJob?.cancel()
        actionJob?.cancel()
        backend.dormitoryId = null
        _state.value = UiState(loggedIn = false, dark = _state.value.dark)
        viewModelScope.launch { io { backend.logout() } }
    }

    fun setDark(dark: Boolean) {
        settings.edit { putBoolean("dark", dark) }
        _state.update { it.copy(dark = dark) }
    }

    fun selectDormitory(id: String) {
        backend.dormitoryId = id
        _state.update { UiState(loggedIn = true, dark = it.dark, home = it.home?.copy(dormitoryId = id)) }
        open(Screen.Home)
    }

    fun open(target: Screen) {
        screen = target
        loadJob?.cancel()
        _state.update { it.copy(loading = true, error = null) }
        loadJob = viewModelScope.launch {
            guarded { load(target) }
            _state.update { it.copy(loading = false) }
        }
    }

    fun refresh() = open(screen)
    fun messageShown() = _state.update { it.copy(message = null) }
    fun clearError() = _state.update { it.copy(error = null) }

    fun submitRequest(category: String, text: String, onDone: () -> Unit) =
        act("Murojaat yuborildi!", onDone) { io { backend.submitRequest(category, text) } }

    fun handleRequest(id: String, status: String, note: String, onDone: () -> Unit) = act(
        when (status) { "done" -> "Murojaat hal qilindi"; "rejected" -> "Murojaat rad etildi"; else -> "Murojaat ishga olindi" }, onDone,
    ) { io { backend.handleRequest(id, status, note) } }

    fun setLeader(floor: Int, userId: String, onDone: () -> Unit) =
        act("$floor-qavat sardori tayinlandi!", onDone) { io { backend.setFloorLeader(floor, userId) } }

    fun setPayment(charge: Charge, paid: Boolean) =
        act(if (paid) "To'lov qayd etildi" else "To'lov bekor qilindi") { io { backend.setPayment(charge.userId, charge.month, paid) } }

    fun submitDuty(dutyId: String, report: String, photo: Uri?, onDone: () -> Unit) = act("Hisobot yuborildi!", onDone) {
        io { backend.submitDutyReport(dutyId, report, photo?.let { encodePhoto(getApplication(), it) }) }
    }

    fun saveCleanliness(items: List<ScoreInput>, photos: Map<String, Uri>, onDone: () -> Unit) = act("Tozalik baholari saqlandi!", onDone) {
        io { backend.saveCleanliness(items.map { item -> item.copy(photo = photos[item.roomId]?.let { encodePhoto(getApplication(), it) }) }) }
    }

    fun markAttendance(statuses: Map<String, String>, onDone: () -> Unit) =
        act("Davomat saqlandi!", onDone) { io { backend.markAttendance(statuses) } }

    fun sendNotice(audience: String, floor: Int?, type: String, title: String, message: String, onDone: () -> Unit) =
        act("Xabarnoma yuborildi!", onDone) { io { backend.sendNotice(audience, floor, type, title, message) } }

    fun markNoticesRead() = act(null) { io { backend.markNoticesRead() } }

    fun showPhoto(id: String) = act(null, reload = false) {
        val photo = io { backend.photo(id) }
        _state.update { it.copy(photo = photo) }
    }
    fun hidePhoto() = _state.update { it.copy(photo = null) }

    fun onPermissionResult() {
        if (!location.hasPermission()) {
            _state.update { it.copy(error = "Davomat uchun joylashuvga ruxsat kerak. Uni telefon sozlamalarida yoqing.") }
            return
        }
        act(null) {
            val place = location.current() ?: throw BackendException("NO_LOCATION")
            io { backend.checkIn(place.latitude, place.longitude, place.accuracy, place.isFake) }
        }
    }

    private suspend fun load(target: Screen) {
        val home = _state.value.home?.takeIf { target != Screen.Home && target != Screen.Profile } ?: io { backend.home() }
        if (backend.dormitoryId == null && home.isAdmin) backend.dormitoryId = home.dormitoryId
        _state.update { if (it.loggedIn) it.copy(home = home) else it }
        if (home.dormitoryId == null) return
        when (target) {
            Screen.Home -> {
                if (home.isManager) fetch({ overview() }) { copy(overview = it) }
                if (!home.isAdmin) {
                    fetch({ charges() }) { copy(charges = it) }
                    fetch({ duties() }) { copy(duties = it) }
                }
                fetch({ notices() }) { copy(notices = it) }
            }
            Screen.Payments -> fetch({ charges() }) { copy(charges = it) }
            Screen.Notices -> fetch({ notices() }) { copy(notices = it) }
            Screen.Profile -> Unit
            Screen.Floors -> {
                fetch({ overview() }) { copy(overview = it) }
                fetch({ residents() }) { copy(residents = it) }
            }
            Screen.Residents, Screen.Attendance -> fetch({ residents() }) { copy(residents = it) }
            Screen.CheckIn -> fetch({ history() }) { copy(history = it) }
            Screen.Duties -> fetch({ duties() }) { copy(duties = it) }
            Screen.Cleanliness -> fetch({ cleanliness() }) { copy(rooms = it) }
            Screen.Requests -> fetch({ requests() }) { copy(requests = it) }
        }
    }

    private suspend fun <T> fetch(request: Backend.() -> T, apply: UiState.(T) -> UiState) {
        val result = io { backend.request() }
        _state.update { if (it.loggedIn) it.apply(result) else it }
    }

    /** Yozuvchi amal: bir vaqtda bittasi, muvaffaqiyatli bo'lsa joriy ekran qayta yuklanadi. */
    private fun act(success: String?, onDone: () -> Unit = {}, reload: Boolean = true, block: suspend () -> Unit) {
        if (actionJob?.isActive == true) return
        _state.update { it.copy(busy = true, error = null) }
        actionJob = viewModelScope.launch {
            val ok = guarded(block)
            _state.update { it.copy(busy = false, message = if (ok) success else null) }
            if (ok) {
                onDone()
                if (reload) refresh()
            }
        }
    }

    private suspend fun guarded(block: suspend () -> Unit): Boolean {
        try {
            block()
            return true
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            val code = (e as? BackendException)?.code
            // Ko'chgan yoki lavozimi o'zgargan foydalanuvchining roli qayta o'qilsin.
            if (code == "NOT_ALLOWED" || code == "NOT_RESIDENT") _state.update { it.copy(home = null) }
            if (code == Backend.SESSION_EXPIRED) _state.value = UiState(loggedIn = false, dark = _state.value.dark, error = errorText(e))
            else _state.update { it.copy(error = errorText(e)) }
            return false
        }
    }

    private suspend fun <T> io(block: () -> T): T = withContext(Dispatchers.IO) { block() }
}
