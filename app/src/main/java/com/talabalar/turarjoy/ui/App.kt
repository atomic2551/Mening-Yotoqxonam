package com.talabalar.turarjoy.ui

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.decodePhoto

private val TABS = listOf(
    Triple(Screen.Home, "Bosh", Icons.Filled.Home), Triple(Screen.Payments, "To'lov", Icons.Filled.CreditCard),
    Triple(Screen.Notices, "Xabar", Icons.Filled.Notifications), Triple(Screen.Profile, "Profil", Icons.Filled.Person),
)

@Composable
fun App(state: UiState, viewModel: AppViewModel) {
    if (!state.loggedIn) return LoginScreen(state, viewModel::login)

    // Oxirgi element ochiq ekran; "Bosh" har doim birinchi.
    var stack by rememberSaveable { mutableStateOf(arrayListOf(Screen.Home.name)) }
    val screen = Screen.valueOf(stack.last())
    val go = { target: Screen -> stack = if (target == Screen.Home) arrayListOf(target.name) else ArrayList(stack - target.name + target.name) }
    val back = { stack = ArrayList(stack.dropLast(1)) }
    BackHandler(stack.size > 1) { back() }
    LaunchedEffect(screen) { viewModel.open(screen) }

    val snackbar = remember { SnackbarHostState() }
    LaunchedEffect(state.message) {
        state.message?.let {
            snackbar.showSnackbar(it)
            viewModel.messageShown()
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        snackbarHost = { SnackbarHost(snackbar) },
        bottomBar = {
            val unread = state.notices.orEmpty().count { !it.read }
            NavigationBar(containerColor = MaterialTheme.colorScheme.surfaceContainer) {
                TABS.forEach { (target, label, icon) ->
                    NavigationBarItem(
                        screen == target, { go(target) }, label = { Text(label) },
                        icon = {
                            BadgedBox({ if (target == Screen.Notices && unread > 0) Badge { Text("$unread") } }) { Icon(icon, contentDescription = null) }
                        },
                    )
                }
            }
        },
    ) { padding ->
        Column(Modifier.padding(padding).consumeWindowInsets(padding).fillMaxSize()) {
            if (state.loading) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (state.error != null) ErrorBanner(state.error, viewModel::refresh)
            Box(Modifier.weight(1f)) {
                val home = state.home
                if (home == null) {
                    EmptyState(loaded = false, state.loading, Icons.Filled.Home, "")
                } else when (screen) {
                    Screen.Home -> HomeScreen(state, home, viewModel, go)
                    Screen.Payments -> PaymentsScreen(state, home, viewModel::setPayment)
                    Screen.Notices -> NoticesScreen(state, home, viewModel)
                    Screen.Profile -> ProfileScreen(state, home, viewModel)
                    Screen.Floors -> FloorsScreen(state, viewModel, back)
                    Screen.Residents -> ResidentsScreen(state, back)
                    Screen.Attendance -> AttendanceScreen(state, home, viewModel, back)
                    Screen.CheckIn -> CheckInScreen(state, home, viewModel, back)
                    Screen.Duties -> DutiesScreen(state, viewModel, back)
                    Screen.Cleanliness -> CleanlinessScreen(state, viewModel, back)
                    Screen.Requests -> RequestsScreen(state, home, viewModel, back)
                }
            }
        }
    }
    state.photo?.let { PhotoDialog(it, viewModel::hidePhoto) }
}

@Composable
private fun ErrorBanner(text: String, onRetry: () -> Unit) {
    Surface(color = MaterialTheme.colorScheme.errorContainer) {
        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(text, Modifier.weight(1f).padding(vertical = 10.dp), color = MaterialTheme.colorScheme.onErrorContainer)
            TextButton(onRetry) { Text("Yangilash") }
        }
    }
}

@Composable
private fun PhotoDialog(base64: String, onDismiss: () -> Unit) {
    val bitmap = remember(base64) { decodePhoto(base64)?.asImageBitmap() }
    AlertDialog(
        onDismiss, confirmButton = { TextButton(onDismiss) { Text("Yopish") } },
        text = { if (bitmap != null) Image(bitmap, contentDescription = "Hisobot rasmi", Modifier.fillMaxWidth()) else Text("Rasm ochilmadi.") },
    )
}

/** Rasm hali yuborilmagan, faqat tanlangan. */
internal fun photoLabel(uri: Uri?) = if (uri == null) "Rasm yuklash" else "Rasm biriktirildi"
