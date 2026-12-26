package com.talabalar.turarjoy.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.Bed
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.MeetingRoom
import androidx.compose.material.icons.filled.SupervisedUserCircle
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.Home

@Composable
internal fun ProfileScreen(state: UiState, home: Home, viewModel: AppViewModel) {
    ListScreen("Profil") {
        item {
            Column(Modifier.fillMaxWidth().padding(vertical = 16.dp), Arrangement.spacedBy(4.dp), Alignment.CenterHorizontally) {
                Avatar(home.name, 96.dp)
                Text(home.name, Modifier.padding(top = 10.dp), style = MaterialTheme.typography.titleLarge)
                Text(
                    if (home.isAdmin) "Administrator" else home.leadFloor?.let { "$it-qavat sardori" } ?: "Talaba",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        val lines = listOfNotNull(
            home.leadFloor?.let { Triple(Icons.Filled.SupervisedUserCircle, "Mas'uliyat", "$it-qavatga qaraydi") },
            home.residence?.let { Triple(Icons.Filled.Apartment, "Yotoqxona", it.dormitory) },
            home.residence?.let { Triple(Icons.Filled.Apartment, "Qavat", "${it.floor}-qavat") },
            home.residence?.let { Triple(Icons.Filled.MeetingRoom, "Xona", "${it.room}-xona") },
            home.residence?.bed?.let { Triple(Icons.Filled.Bed, "Joy", "$it-o'rin") },
        )
        if (lines.isNotEmpty()) {
            item {
                Panel {
                    lines.forEachIndexed { index, (icon, label, value) ->
                        if (index > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                        Line(icon, label) { Text(value, fontWeight = FontWeight.SemiBold) }
                    }
                }
            }
        }
        item {
            Panel {
                Line(Icons.Filled.DarkMode, "Tungi rejim") {
                    Switch(state.dark ?: isSystemInDarkTheme(), viewModel::setDark, Modifier.semantics { contentDescription = "Tungi rejim" })
                }
            }
        }
        item { BusyButton("Tizimdan chiqish", busy = false, icon = Icons.AutoMirrored.Filled.Logout, color = Color(0xFFDC2626), onClick = viewModel::logout) }
    }
}

@Composable
private fun Line(icon: ImageVector, label: String, value: @Composable () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), Arrangement.spacedBy(12.dp), Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(label, Modifier.weight(1f), color = MaterialTheme.colorScheme.onSurfaceVariant)
        value()
    }
}
