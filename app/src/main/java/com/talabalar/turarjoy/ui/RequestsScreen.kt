package com.talabalar.turarjoy.ui

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.ServiceRequest
import com.talabalar.turarjoy.ui.theme.successColor
import com.talabalar.turarjoy.ui.theme.warningColor

private val CATEGORIES = listOf("repair" to "Ta'mirlash", "cleaning" to "Tozalik", "internet" to "Internet", "other" to "Boshqa")
private const val MAX_LENGTH = 1000

@Composable
internal fun RequestsScreen(state: UiState, onSend: (String, String, () -> Unit) -> Unit, onRefresh: () -> Unit) {
    var category by rememberSaveable { mutableStateOf(CATEGORIES.first().first) }
    var text by rememberSaveable { mutableStateOf("") }

    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Panel {
                Text("Yangi so'rov", style = MaterialTheme.typography.titleLarge)
                if (state.residence == null) {
                    Text(if (state.loaded) "So'rov yuborish uchun yotoqxonaga joylashgan bo'lishingiz kerak." else "Ma'lumot yuklanmadi.")
                    ErrorText(state.error)
                    BusyButton("Yangilash", state.busy, onClick = onRefresh)
                } else {
                    Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(8.dp)) {
                        CATEGORIES.forEach { (key, label) -> FilterChip(category == key, { category = key }, { Text(label) }) }
                    }
                    OutlinedTextField(
                        text, { text = it.take(MAX_LENGTH) }, Modifier.fillMaxWidth(), label = { Text("Muammoni yozing") },
                        minLines = 3, maxLines = 6,
                    )
                    ErrorText(state.error)
                    BusyButton("Yuborish", state.busy, enabled = text.isNotBlank()) { onSend(category, text) { text = "" } }
                }
            }
        }
        items(state.requests, key = { it.id }) { RequestCard(it) }
    }
}

@Composable
private fun RequestCard(request: ServiceRequest) {
    val (label, color) = when (request.status) {
        "new" -> "Yangi" to MaterialTheme.colorScheme.primary
        "in_progress" -> "Bajarilmoqda" to warningColor()
        "done" -> "Bajarildi" to successColor()
        else -> "Rad etildi" to MaterialTheme.colorScheme.error
    }
    Panel {
        Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
            Text(CATEGORIES.toMap()[request.category] ?: request.category, style = MaterialTheme.typography.titleMedium)
            Pill(label, color)
        }
        Text(request.body)
        Text(formatDate(utcDate(request.createdAt)) + ", " + formatTime(request.createdAt), color = MaterialTheme.colorScheme.onSurfaceVariant)
        request.adminNote?.let { Text("Javob: $it", color = MaterialTheme.colorScheme.primary) }
    }
}
