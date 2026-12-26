package com.talabalar.turarjoy.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.talabalar.turarjoy.data.Attendance
import com.talabalar.turarjoy.ui.theme.BrandGradient
import com.talabalar.turarjoy.ui.theme.successColor

@Composable
fun App(viewModel: AppViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    if (!state.loggedIn) return LoginScreen(state, viewModel::login)

    var tab by rememberSaveable { mutableIntStateOf(0) }
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = { Header(state, viewModel::logout) },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                listOf("Davomat" to Icons.Filled.LocationOn, "So'rovlar" to Icons.Filled.Build).forEachIndexed { index, (label, icon) ->
                    NavigationBarItem(tab == index, { tab = index }, { Icon(icon, contentDescription = null) }, label = { Text(label) })
                }
            }
        },
    ) { padding ->
        Box(Modifier.padding(padding).imePadding()) {
            if (tab == 0) AttendanceScreen(state, viewModel) else RequestsScreen(state, viewModel::submitRequest, viewModel::refresh)
        }
    }
}

@Composable
private fun Header(state: UiState, onLogout: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().background(BrandGradient, RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp))
            .statusBarsPadding().padding(start = 20.dp, end = 8.dp, top = 12.dp, bottom = 20.dp),
        Arrangement.spacedBy(14.dp), Alignment.CenterVertically,
    ) {
        Logo(48.dp)
        Column(Modifier.weight(1f)) {
            Text(state.residence?.dormitory ?: "Mening Yotoqxonam", color = Color.White, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            state.residence?.let { Text("${it.room}-xona", color = Color.White.copy(alpha = 0.85f)) }
        }
        TextButton(onLogout) { Text("Chiqish", color = Color.White) }
    }
}

@Composable
private fun LoginScreen(state: UiState, onLogin: (String, String) -> Unit) {
    var email by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    Column(
        Modifier.fillMaxSize().background(BrandGradient).systemBarsPadding().imePadding()
            .verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 40.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Logo(96.dp)
        Spacer(Modifier.height(20.dp))
        Text("Mening Yotoqxonam", color = Color.White, style = MaterialTheme.typography.headlineMedium)
        Text("Davomat va so'rovlar", color = Color.White.copy(alpha = 0.85f))
        Spacer(Modifier.height(32.dp))
        Panel {
            Text("Tizimga kirish", style = MaterialTheme.typography.titleLarge)
            Text("Saytda ochgan hisobingiz bilan kiring.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            OutlinedTextField(
                email, { email = it }, Modifier.fillMaxWidth(), label = { Text("Email") }, singleLine = true, shape = RoundedCornerShape(14.dp),
                leadingIcon = { Icon(Icons.Filled.Email, contentDescription = null) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            )
            OutlinedTextField(
                password, { password = it }, Modifier.fillMaxWidth(), label = { Text("Parol") }, singleLine = true, shape = RoundedCornerShape(14.dp),
                leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
                visualTransformation = PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            )
            ErrorText(state.error)
            BusyButton("Kirish", state.busy, enabled = email.isNotBlank() && password.isNotEmpty()) { onLogin(email, password) }
        }
    }
}

@Composable
private fun AttendanceScreen(state: UiState, viewModel: AppViewModel) {
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
        viewModel.onPermissionResult()
    }
    val today = state.history.firstOrNull { it.date == today() }

    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Panel {
                val residence = state.residence
                when {
                    residence != null -> {
                        Text("Bugungi davomat", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(
                            when {
                                today == null -> "Bugun belgilanmagan"
                                today.isInside -> "Bugun belgilandi, ${formatTime(today.checkedAt)}"
                                else -> "Hududdan tashqaridasiz: ${today.distanceMeters} m"
                            },
                            style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.SemiBold,
                        )
                        Text(
                            "Davomat vaqti: ${residence.checkInStart}-${residence.checkInEnd}. Koordinatangiz bazada saqlanmaydi.",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    state.loaded -> Text("Siz hali yotoqxonaga joylashtirilmagansiz. Arizani saytda yuboring.")
                    state.busy -> CircularProgressIndicator()
                    else -> Text("Ma'lumot yuklanmadi.")
                }
                ErrorText(state.error)
                if (residence != null && today?.isInside != true) {
                    BusyButton("Davomatni belgilash", state.busy) {
                        permission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
                    }
                } else {
                    BusyButton("Yangilash", state.busy, onClick = viewModel::refresh)
                }
            }
        }
        if (state.history.isNotEmpty()) {
            item { Text("Oxirgi 30 yozuv", style = MaterialTheme.typography.titleMedium) }
            items(state.history, key = { it.date }) { HistoryRow(it) }
        }
    }
}

@Composable
private fun HistoryRow(item: Attendance) {
    Row(
        Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surface, RoundedCornerShape(14.dp)).padding(horizontal = 16.dp, vertical = 12.dp),
        Arrangement.SpaceBetween, Alignment.CenterVertically,
    ) {
        Text(formatDate(item.date))
        if (item.isInside) Pill("Bor", successColor()) else Pill("Hududda emas", MaterialTheme.colorScheme.error)
    }
}
