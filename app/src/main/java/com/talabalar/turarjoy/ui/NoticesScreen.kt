package com.talabalar.turarjoy.ui

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.CleaningServices
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.ui.theme.Amber
import com.talabalar.turarjoy.ui.theme.Blue
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Violet

private val TYPES = listOf("system" to "Tizim", "payment" to "To'lov", "duty" to "Navbat", "request" to "Murojaat")

@Composable
internal fun NoticesScreen(state: UiState, home: Home, viewModel: AppViewModel) {
    var writing by rememberSaveable { mutableStateOf(false) }
    val notices = state.notices.orEmpty()
    val unread = notices.count { !it.read }
    ListScreen(
        "Xabarnomalar",
        action = { if (home.isManager && home.dormitoryId != null) IconButton({ writing = true }) { Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Xabar yuborish") } },
    ) {
        if (unread > 0) item { TextButton(viewModel::markNoticesRead, enabled = !state.busy) { Text("$unread ta o'qilmagan. Barchasini o'qi") } }
        if (notices.isEmpty()) {
            item { EmptyState(state.notices != null || home.dormitoryId == null, state.loading, Icons.Filled.Notifications, "Xabarnomalar yo'q", "Hozircha hech qanday xabar yo'q") }
        }
        items(notices, key = { it.id }) { notice ->
            val (icon, color) = when (notice.type) {
                "payment" -> Icons.Filled.CreditCard to Green
                "duty" -> Icons.Filled.CleaningServices to Blue
                "request" -> Icons.Filled.Forum to Violet
                else -> Icons.Filled.Info to Amber
            }
            Panel {
                InfoRow(
                    notice.title, formatDate(utcDate(notice.createdAt)) + ", " + formatTime(notice.createdAt),
                    leading = { IconTile(icon, color) }, trailing = { if (!notice.read) Pill("Yangi", Blue) },
                )
                Text(notice.message)
            }
        }
    }
    if (writing) SendDialog(state, home, viewModel) { writing = false }
}

@Composable
private fun SendDialog(state: UiState, home: Home, viewModel: AppViewModel, onClose: () -> Unit) {
    // Sardor faqat o'z qavatiga yuboradi.
    val audiences = home.leadFloor?.let { listOf("$it" to "$it-qavat talabalari") }
        ?: (listOf("all" to "Barcha", "students" to "Barcha talabalar", "leaders" to "Barcha sardorlar") +
            state.overview?.floors.orEmpty().map { "${it.floor}" to "${it.floor}-qavat" })
    var audience by rememberSaveable { mutableStateOf(audiences.first().first) }
    var type by rememberSaveable { mutableStateOf(TYPES.first().first) }
    var title by rememberSaveable { mutableStateOf("") }
    var message by rememberSaveable { mutableStateOf("") }
    FormDialog(
        Icons.AutoMirrored.Filled.Send, "Xabar yuborish", "Yuborish", state, enabled = title.isNotBlank() && message.isNotBlank(),
        onConfirm = {
            val floor = audience.toIntOrNull()
            viewModel.sendNotice(if (floor == null) audience else "floor", floor, type, title, message, onClose)
        },
        onDismiss = { onClose(); viewModel.clearError() },
    ) {
        Text("Kimga:", style = MaterialTheme.typography.labelLarge)
        Chips(audiences, audience) { audience = it }
        Text("Tur:", style = MaterialTheme.typography.labelLarge)
        Chips(TYPES, type) { type = it }
        OutlinedTextField(title, { title = it.take(120) }, Modifier.fillMaxWidth(), label = { Text("Sarlavha") }, singleLine = true, shape = RoundedCornerShape(14.dp))
        OutlinedTextField(message, { message = it.take(1000) }, Modifier.fillMaxWidth(), label = { Text("Xabar matni") }, minLines = 3, maxLines = 6, shape = RoundedCornerShape(14.dp))
    }
}
