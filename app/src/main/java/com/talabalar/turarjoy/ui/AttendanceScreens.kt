package com.talabalar.turarjoy.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Save
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.Attendance
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.data.Resident
import com.talabalar.turarjoy.ui.theme.Amber
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Red

private val MARKS = listOf(
    Triple("present", "Keldi", Icons.Filled.Check to Color(0xFF16A34A)),
    Triple("absent", "Kelmadi", Icons.Filled.Close to Color(0xFFDC2626)),
    Triple("excused", "Sababli", Icons.Filled.Info to Color(0xFFD97706)),
)

/** Admin va sardor: bugungi davomat. GPS bilan kelganlar o'zi ko'rinadi, qolganini qo'lda belgilash mumkin. */
@Composable
internal fun AttendanceScreen(state: UiState, home: Home, viewModel: AppViewModel, onBack: () -> Unit) {
    val floors = state.residents.floors()
    var chosen by rememberSaveable { mutableStateOf<Int?>(null) }
    val floor = chosen ?: floors.firstOrNull()
    var edits by rememberSaveable { mutableStateOf(hashMapOf<String, String>()) }
    val people = state.residents.orEmpty().filter { it.floor == floor }
    val statusOf = { r: Resident -> edits[r.userId] ?: r.status }

    ListScreen(
        "Davomat", onBack,
        bottom = {
            if (edits.isNotEmpty()) {
                Box(Modifier.background(MaterialTheme.colorScheme.surface).padding(16.dp)) {
                    BusyButton("Davomatni saqlash (${edits.size})", state.busy, icon = Icons.Filled.Save) {
                        viewModel.markAttendance(edits) { edits = hashMapOf() }
                    }
                }
            }
        },
    ) {
        item { FloorChips(floors, floor, all = false) { chosen = it } }
        item {
            Column(
                Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.primaryContainer, RoundedCornerShape(16.dp)).padding(16.dp),
                Arrangement.spacedBy(6.dp),
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.CalendarMonth, contentDescription = null, Modifier.size(20.dp), tint = MaterialTheme.colorScheme.onPrimaryContainer)
                    Text(formatDateLong(today()), color = MaterialTheme.colorScheme.onPrimaryContainer, fontWeight = FontWeight.SemiBold)
                }
                Text(
                    MARKS.joinToString("   ") { (key, label) -> "${people.count { statusOf(it) == key }} $label" } + "   ${people.count { statusOf(it) == "missing" }} Belgilanmagan",
                    color = MaterialTheme.colorScheme.onPrimaryContainer, style = MaterialTheme.typography.bodySmall,
                )
            }
        }
        if (people.isEmpty()) item { EmptyState(state.residents != null, state.loading, Icons.Filled.People, "Talaba yo'q") }
        people.groupBy { it.room }.forEach { (room, members) ->
            item(key = "room-$room") { Text("$room-xona", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelLarge) }
            items(members, key = { it.userId }) { resident ->
                val self = resident.userId == home.userId
                Panel {
                    InfoRow(
                        resident.name,
                        listOfNotNull(
                            resident.bed?.let { "$it-o'rin" },
                            when {
                                self -> "O'zingiz GPS bilan belgilang"
                                resident.status == "missing" -> null
                                resident.manual -> "Qo'lda"
                                else -> "GPS"
                            },
                        ).joinToString(" · "),
                        leading = {},
                        trailing = {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                MARKS.forEach { (key, label, look) ->
                                    val selected = statusOf(resident) == key
                                    Box(
                                        Modifier.size(44.dp).clip(RoundedCornerShape(10.dp))
                                            .background(if (selected) look.second else MaterialTheme.colorScheme.surfaceVariant)
                                            .selectable(selected, enabled = !self && !state.busy, role = Role.RadioButton) {
                                                edits = HashMap(edits).apply { if (key == resident.status) remove(resident.userId) else put(resident.userId, key) }
                                            },
                                        Alignment.Center,
                                    ) { Icon(look.first, "${resident.name}: $label", Modifier.size(20.dp), tint = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant) }
                                }
                            }
                        },
                    )
                }
            }
        }
    }
}

/** Yashovchi o'z davomatini GPS bilan belgilaydi. */
@Composable
internal fun CheckInScreen(state: UiState, home: Home, viewModel: AppViewModel, onBack: () -> Unit) {
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { viewModel.onPermissionResult() }
    val today = state.history?.firstOrNull { it.date == today() }
    ListScreen("Davomat", onBack) {
        home.residence?.let { residence ->
            item {
                Panel {
                    Secondary("Bugungi davomat")
                    Text(
                        when {
                            state.history == null -> "..."
                            today == null -> "Bugun belgilanmagan"
                            today.isInside -> "Bugun belgilandi, ${formatTime(today.checkedAt)}"
                            today.excused -> "Sababli deb belgilangan"
                            today.distanceMeters == null -> "Kelmagan deb belgilangan"
                            else -> "Hududdan tashqaridasiz: ${today.distanceMeters} m"
                        },
                        style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold,
                    )
                    Secondary("Davomat vaqti: ${residence.checkInStart}-${residence.checkInEnd}. Koordinatangiz bazada saqlanmaydi.")
                    if (state.history != null && today?.isInside != true) {
                        BusyButton("Davomatni belgilash", state.busy, icon = Icons.Filled.LocationOn) {
                            permission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
                        }
                    }
                }
            }
        }
        if (!state.history.isNullOrEmpty()) {
            item { Text("Oxirgi 30 yozuv", style = MaterialTheme.typography.titleMedium) }
            items(state.history, key = { it.date }) { HistoryRow(it) }
        }
    }
}

@Composable
private fun HistoryRow(item: Attendance) {
    Panel {
        Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
            Text(formatDate(item.date))
            when {
                item.isInside -> Pill("Keldi", Green)
                item.excused -> Pill("Sababli", Amber)
                item.distanceMeters != null -> Pill("Hududda emas", Red)
                else -> Pill("Kelmadi", Red)
            }
        }
    }
}
