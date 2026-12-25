package com.talabalar.turarjoy.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.talabalar.turarjoy.data.Attendance

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun App(viewModel: AppViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Mening Yotoqxonam") },
                actions = { if (state.loggedIn) TextButton(onClick = viewModel::logout) { Text("Chiqish") } },
            )
        },
    ) { padding ->
        if (state.loggedIn) HomeScreen(state, viewModel, padding) else LoginScreen(state, viewModel::login, padding)
    }
}

@Composable
private fun LoginScreen(state: UiState, onLogin: (String, String) -> Unit, padding: PaddingValues) {
    var email by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    Column(
        Modifier.fillMaxSize().padding(padding).imePadding().verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text("Kirish", style = MaterialTheme.typography.headlineMedium)
        Text("Saytda ochgan hisobingiz bilan kiring.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        OutlinedTextField(
            email, { email = it }, Modifier.fillMaxWidth(), label = { Text("Email") }, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        )
        OutlinedTextField(
            password, { password = it }, Modifier.fillMaxWidth(), label = { Text("Parol") }, singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        )
        ErrorText(state.error)
        BusyButton("Kirish", state.busy, enabled = email.isNotBlank() && password.isNotEmpty()) { onLogin(email, password) }
    }
}

@Composable
private fun HomeScreen(state: UiState, viewModel: AppViewModel, padding: PaddingValues) {
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
        viewModel.onPermissionResult()
    }
    val today = state.history.firstOrNull { it.date == today() }

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            val residence = state.residence
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    when {
                        residence != null -> {
                            Text("${residence.dormitory}, ${residence.room}-xona", style = MaterialTheme.typography.titleMedium)
                            Text(
                                when {
                                    today == null -> "Bugun belgilanmagan"
                                    today.isInside -> "Bugun belgilandi, ${formatTime(today.checkedAt)}"
                                    else -> "Hududdan tashqaridasiz: ${today.distanceMeters} m"
                                },
                                style = MaterialTheme.typography.headlineSmall,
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
                }
            }
        }
        if (state.error != null) item { ErrorText(state.error) }
        item {
            if (state.residence != null && today?.isInside != true) {
                BusyButton("Davomatni belgilash", state.busy) {
                    permission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
                }
            } else {
                BusyButton("Yangilash", state.busy, onClick = viewModel::refresh)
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
    Column {
        Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), Arrangement.SpaceBetween) {
            Text(formatDate(item.date))
            Text(
                if (item.isInside) "Bor" else "Hududda emas",
                fontWeight = FontWeight.Medium,
                color = if (item.isInside) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
            )
        }
        HorizontalDivider()
    }
}

@Composable
private fun ErrorText(text: String?) {
    if (text != null) Text(text, color = MaterialTheme.colorScheme.error)
}

@Composable
private fun BusyButton(text: String, busy: Boolean, enabled: Boolean = true, onClick: () -> Unit) {
    Button(onClick, Modifier.fillMaxWidth().heightIn(min = 52.dp), enabled = enabled && !busy) {
        if (busy) CircularProgressIndicator(Modifier.size(20.dp).align(Alignment.CenterVertically), strokeWidth = 2.dp)
        else Text(text)
    }
}
