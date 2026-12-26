package com.talabalar.turarjoy.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.data.ServiceRequest
import com.talabalar.turarjoy.ui.theme.Amber
import com.talabalar.turarjoy.ui.theme.Blue
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Red
import com.talabalar.turarjoy.ui.theme.Violet

private val CATEGORIES = listOf("repair" to "Ta'mirlash", "cleaning" to "Tozalik", "internet" to "Internet", "other" to "Boshqa")

@Composable
internal fun RequestsScreen(state: UiState, home: Home, viewModel: AppViewModel, onBack: () -> Unit) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    var writing by rememberSaveable { mutableStateOf(false) }
    var answering by rememberSaveable { mutableStateOf<String?>(null) }
    val (open, closed) = state.requests.orEmpty().partition(ServiceRequest::isOpen)
    val shown = if (tab == 0) open else closed

    Box(Modifier.fillMaxSize()) {
        ListScreen("Murojaatlar", onBack) {
            item { Tabs(listOf("Kutilmoqda (${open.size})", "Yopilgan (${closed.size})"), tab) { tab = it } }
            if (shown.isEmpty()) {
                item {
                    EmptyState(
                        state.requests != null, state.loading, Icons.Filled.Forum, if (tab == 0) "Murojaatlar yo'q" else "Yopilgan murojaatlar yo'q",
                        if (home.residence != null) "Murojaat yuborish uchun + tugmasini bosing" else "",
                    )
                }
            }
            items(shown, key = { it.id }) { RequestPanel(it) { answering = it.id } }
        }
        if (home.residence != null) {
            FloatingActionButton({ writing = true }, Modifier.align(Alignment.BottomEnd).padding(16.dp), containerColor = MaterialTheme.colorScheme.primary) {
                Icon(Icons.Filled.Add, contentDescription = "Yangi murojaat")
            }
        }
    }
    if (writing) NewRequestDialog(state, viewModel) { writing = false }
    state.requests?.find { it.id == answering }?.let { AnswerDialog(it, state, viewModel) { answering = null } }
}

@Composable
private fun RequestPanel(request: ServiceRequest, onAnswer: () -> Unit) {
    Panel {
        InfoRow(
            CATEGORIES.toMap()[request.category] ?: request.category,
            listOfNotNull(request.name, request.floor?.let { "$it-qavat" }, request.room?.let { "$it-xona" }).joinToString(" · "),
            leading = { IconTile(Icons.Filled.Forum, Violet) },
            trailing = {
                when (request.status) {
                    "new" -> Pill("Kutilmoqda", Amber)
                    "in_progress" -> Pill("Bajarilmoqda", Blue)
                    "done" -> Pill("Hal qilindi", Green)
                    else -> Pill("Rad etildi", Red)
                }
            },
        )
        Text(request.body)
        Secondary(formatDate(utcDate(request.createdAt)) + ", " + formatTime(request.createdAt))
        request.adminNote?.let { Text("Javob: $it", color = MaterialTheme.colorScheme.primary) }
        if (request.canHandle && request.isOpen) BusyButton("Javob berish", busy = false, onClick = onAnswer)
    }
}

@Composable
private fun NewRequestDialog(state: UiState, viewModel: AppViewModel, onClose: () -> Unit) {
    var category by rememberSaveable { mutableStateOf(CATEGORIES.first().first) }
    var text by rememberSaveable { mutableStateOf("") }
    FormDialog(
        Icons.Filled.Forum, "Yangi murojaat", "Yuborish", state, enabled = text.isNotBlank(),
        onConfirm = { viewModel.submitRequest(category, text, onClose) },
        onDismiss = { onClose(); viewModel.clearError() },
    ) {
        Chips(CATEGORIES, category) { category = it }
        OutlinedTextField(
            text, { text = it.take(1000) }, Modifier.fillMaxWidth(), label = { Text("Batafsil tavsif") }, minLines = 3, maxLines = 6,
            shape = RoundedCornerShape(14.dp),
        )
    }
}

@Composable
private fun AnswerDialog(request: ServiceRequest, state: UiState, viewModel: AppViewModel, onClose: () -> Unit) {
    var note by rememberSaveable { mutableStateOf("") }
    val send = { status: String -> viewModel.handleRequest(request.id, status, note, onClose) }
    FormDialog(
        Icons.Filled.Forum, "Murojaatga javob", "Hal qilindi", state, enabled = true,
        onConfirm = { send("done") }, onDismiss = { onClose(); viewModel.clearError() },
    ) {
        Text(request.body)
        OutlinedTextField(
            note, { note = it.take(500) }, Modifier.fillMaxWidth(), label = { Text("Javob (rad etishda shart)") }, maxLines = 4,
            shape = RoundedCornerShape(14.dp),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (request.status == "new") OutlinedButton({ send("in_progress") }, enabled = !state.busy) { Text("Ishga olish") }
            OutlinedButton({ send("rejected") }, enabled = !state.busy && note.isNotBlank()) { Text("Rad etish") }
        }
    }
}
