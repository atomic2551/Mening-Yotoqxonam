package com.talabalar.turarjoy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.SupervisedUserCircle
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.FloorInfo
import com.talabalar.turarjoy.data.Resident
import com.talabalar.turarjoy.ui.theme.Blue
import com.talabalar.turarjoy.ui.theme.Cyan
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Red
import com.talabalar.turarjoy.ui.theme.Teal

private val FLOOR_COLORS = listOf(Blue, Cyan, Teal, Color(0xFF16A34A))

internal fun List<Resident>?.floors() = orEmpty().map { it.floor }.distinct().sorted()
internal fun Resident.place() = "$floor-qavat | $room-xona" + (bed?.let { " | $it-o'rin" } ?: "")

@Composable
internal fun ResidentsScreen(state: UiState, onBack: () -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var floor by rememberSaveable { mutableStateOf<Int?>(null) }
    val shown = state.residents.orEmpty().filter { (floor == null || it.floor == floor) && matches(query, it.name, it.room, it.phone) }
    ListScreen("Talabalar", onBack) {
        item { SearchField(query) { query = it } }
        item { FloorChips(state.residents.floors(), floor, all = true) { floor = it } }
        if (shown.isEmpty()) {
            item { EmptyState(state.residents != null, state.loading, Icons.Filled.People, "Talaba topilmadi") }
        } else {
            item { Secondary("${shown.size} ta talaba") }
            items(shown, key = { it.userId }) {
                Panel { InfoRow(it.name, listOfNotNull(it.place(), it.phone).joinToString("\n"), { Avatar(it.name) }) }
            }
        }
    }
}

@Composable
internal fun FloorsScreen(state: UiState, viewModel: AppViewModel, onBack: () -> Unit) {
    var assigning by rememberSaveable { mutableStateOf<Int?>(null) }
    val floors = state.overview?.floors.orEmpty()
    ListScreen("Qavatlar", onBack) {
        if (floors.isEmpty()) item { EmptyState(state.overview != null, state.loading, Icons.Filled.Apartment, "Xona qo'shilmagan", "Xonalarni saytda qo'shing") }
        items(floors, key = { it.floor }) { FloorPanel(it, FLOOR_COLORS[(it.floor - 1).mod(FLOOR_COLORS.size)]) { assigning = it.floor } }
    }
    assigning?.let { floor ->
        LeaderDialog(floor, state, onPick = { user -> viewModel.setLeader(floor, user) { assigning = null } }) {
            assigning = null
            viewModel.clearError()
        }
    }
}

@Composable
private fun FloorPanel(info: FloorInfo, color: Color, onAssign: () -> Unit) {
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(MaterialTheme.colorScheme.surface)) {
        Row(
            Modifier.fillMaxWidth().background(Brush.horizontalGradient(listOf(color, color.copy(alpha = 0.75f)))).padding(14.dp),
            Arrangement.spacedBy(12.dp), Alignment.CenterVertically,
        ) {
            Box(Modifier.size(46.dp).background(Color.White.copy(alpha = 0.25f), CircleShape), Alignment.Center) {
                Text("${info.floor}", color = Color.White, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            }
            Column {
                Text("${info.floor}-qavat", color = Color.White, style = MaterialTheme.typography.titleMedium)
                Text("${info.residents} ta talaba", color = Color.White, style = MaterialTheme.typography.bodySmall)
            }
        }
        Column(Modifier.padding(14.dp), Arrangement.spacedBy(12.dp)) {
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(10.dp), Alignment.CenterVertically) {
                IconTile(Icons.Filled.SupervisedUserCircle, color)
                Column(Modifier.weight(1f)) {
                    Secondary("Qavat sardori")
                    Text(info.leader ?: "Tayinlanmagan", style = MaterialTheme.typography.titleSmall)
                }
                OutlinedButton(onAssign) { Text(if (info.leader == null) "Tayinlash" else "O'zgartirish") }
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(8.dp)) {
                Cell(formatSum(info.paid).removeSuffix(" so'm"), "To'langan", Green)
                Cell(formatSum(info.debt).removeSuffix(" so'm"), "Qarzdor", Red)
                Cell("${info.rooms}", "Xonalar", color)
            }
        }
    }
}

@Composable
private fun RowScope.Cell(value: String, label: String, color: Color) {
    Column(
        Modifier.weight(1f).background(color.copy(alpha = 0.14f), RoundedCornerShape(10.dp)).padding(vertical = 8.dp, horizontal = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(value, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, maxLines = 1)
        Secondary(label)
    }
}

@Composable
private fun LeaderDialog(floor: Int, state: UiState, onPick: (String) -> Unit, onDismiss: () -> Unit) {
    var query by remember { mutableStateOf("") }
    val people = state.residents.orEmpty().filter { it.floor == floor && matches(query, it.name, it.room) }
    AlertDialog(
        onDismiss, confirmButton = { TextButton(onDismiss) { Text("Bekor") } }, title = { Text("$floor-qavat sardorini tayinlash") },
        containerColor = MaterialTheme.colorScheme.surface,
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SearchField(query) { query = it }
                ErrorText(state.error)
                if (people.isEmpty()) Text("Bu qavatda talaba topilmadi.")
                LazyColumn(Modifier.heightIn(max = 320.dp)) {
                    items(people, key = { it.userId }) {
                        Box(Modifier.clickable(enabled = !state.busy) { onPick(it.userId) }.padding(vertical = 8.dp)) {
                            InfoRow(it.name, it.place(), { Avatar(it.name, 36.dp) })
                        }
                    }
                }
            }
        },
    )
}
