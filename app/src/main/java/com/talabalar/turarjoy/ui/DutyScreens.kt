package com.talabalar.turarjoy.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddAPhoto
import androidx.compose.material.icons.filled.CleaningServices
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.StarOutline
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.RoomScore
import com.talabalar.turarjoy.data.ScoreInput
import com.talabalar.turarjoy.ui.theme.Amber
import com.talabalar.turarjoy.ui.theme.Blue
import com.talabalar.turarjoy.ui.theme.Gold
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Red

@Composable
private fun PhotoPicker(uri: Uri?, onPick: (Uri) -> Unit) {
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { if (it != null) onPick(it) }
    TextButton({ picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }) {
        Icon(Icons.Filled.AddAPhoto, contentDescription = null, Modifier.size(20.dp))
        Text(photoLabel(uri), Modifier.padding(start = 8.dp))
    }
}

@Composable
internal fun DutiesScreen(state: UiState, viewModel: AppViewModel, onBack: () -> Unit) {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    var reporting by rememberSaveable { mutableStateOf<String?>(null) }
    var text by rememberSaveable { mutableStateOf("") }
    var photo by rememberSaveable { mutableStateOf<Uri?>(null) }
    val (done, waiting) = state.duties.orEmpty().partition { it.done }
    val shown = if (tab == 0) waiting else done

    ListScreen("Navbat", onBack) {
        item { Tabs(listOf("Kutilmoqda (${waiting.size})", "Bajarilgan (${done.size})"), tab) { tab = it } }
        if (shown.isEmpty()) {
            item { EmptyState(state.duties != null, state.loading, Icons.Filled.CleaningServices, if (tab == 0) "Kutilayotgan navbat yo'q" else "Bajarilgan navbat yo'q") }
        }
        items(shown, key = { it.id }) { duty ->
            Panel {
                InfoRow(
                    "${duty.floor}-qavat | ${duty.room}-xona", formatDate(duty.date),
                    leading = { IconTile(Icons.Filled.CleaningServices, Blue) },
                    trailing = {
                        when {
                            duty.done -> Pill("Bajarilgan", Green)
                            duty.today -> Pill("Bugun", Amber)
                            else -> Pill("Bajarilmagan", Red)
                        }
                    },
                )
                duty.report?.let { Text(it) }
                duty.reportedBy?.let { Secondary("Topshirdi: $it") }
                if (duty.hasPhoto) TextButton({ viewModel.showPhoto(duty.id) }, enabled = !state.busy) { Text("Rasmni ko'rish") }
                if (duty.mine && duty.today && !duty.done) BusyButton("Hisobot yuborish", busy = false) { reporting = duty.id }
            }
        }
    }
    reporting?.let { id ->
        val close = {
            reporting = null
            text = ""
            photo = null
        }
        FormDialog(
            Icons.Filled.CleaningServices, "Navbat hisoboti", "Yuborish", state, enabled = text.isNotBlank(),
            onConfirm = { viewModel.submitDuty(id, text, photo, close) },
            onDismiss = { close(); viewModel.clearError() },
        ) {
            OutlinedTextField(
                text, { text = it.take(1000) }, Modifier.fillMaxWidth(), minLines = 3, maxLines = 6, shape = RoundedCornerShape(14.dp),
                placeholder = { Text("Xona tozalandi, hamma narsa o'z joyida...") }, label = { Text("Hisobot") },
            )
            PhotoPicker(photo) { photo = it }
        }
    }
}

@Composable
internal fun CleanlinessScreen(state: UiState, viewModel: AppViewModel, onBack: () -> Unit) {
    val rooms = state.rooms.orEmpty()
    val floors = rooms.map { it.floor }.distinct().sorted()
    var chosen by rememberSaveable { mutableStateOf<Int?>(null) }
    val floor = chosen ?: floors.firstOrNull()
    var scores by rememberSaveable { mutableStateOf(hashMapOf<String, Int>()) }
    var comments by rememberSaveable { mutableStateOf(hashMapOf<String, String>()) }
    var photos by rememberSaveable { mutableStateOf(hashMapOf<String, Uri>()) }

    ListScreen(
        "Tozalik holati", onBack,
        bottom = {
            if (scores.isNotEmpty()) {
                Box(Modifier.background(MaterialTheme.colorScheme.surface).padding(16.dp)) {
                    BusyButton("Hisobotni saqlash (${scores.size} xona)", state.busy, icon = Icons.Filled.Save) {
                        val items = scores.map { (room, score) -> ScoreInput(room, score, comments[room] ?: rooms.find { it.roomId == room }?.comment.orEmpty(), null) }
                        viewModel.saveCleanliness(items, photos) {
                            scores = hashMapOf()
                            comments = hashMapOf()
                            photos = hashMapOf()
                        }
                    }
                }
            }
        },
    ) {
        item { FloorChips(floors, floor, all = false) { chosen = it } }
        if (rooms.isEmpty()) item { EmptyState(state.rooms != null, state.loading, Icons.Filled.Star, "Xona yo'q") }
        items(rooms.filter { it.floor == floor }, key = { it.roomId }) { room ->
            RoomPanel(
                room, scores[room.roomId], comments[room.roomId], photos[room.roomId], state.busy,
                onScore = { scores = HashMap(scores).apply { put(room.roomId, it) } },
                onComment = { comments = HashMap(comments).apply { put(room.roomId, it) } },
                onPhoto = { photos = HashMap(photos).apply { put(room.roomId, it) } },
                onShowPhoto = { room.id?.let(viewModel::showPhoto) },
            )
        }
    }
}

@Composable
private fun RoomPanel(
    room: RoomScore, edited: Int?, comment: String?, photo: Uri?, busy: Boolean,
    onScore: (Int) -> Unit, onComment: (String) -> Unit, onPhoto: (Uri) -> Unit, onShowPhoto: () -> Unit,
) {
    val score = edited ?: room.score ?: 0
    Panel {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("${room.room}-xona", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium)
            (1..5).forEach { star ->
                IconButton({ onScore(star) }, Modifier.size(40.dp), enabled = !busy) {
                    Icon(
                        if (star <= score) Icons.Filled.Star else Icons.Filled.StarOutline, "${room.room}-xona: $star ball",
                        tint = if (star <= score) Gold else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        if (edited == null) {
            room.comment?.let { Secondary(it) }
            if (room.hasPhoto) TextButton(onShowPhoto, enabled = !busy) { Text("Rasmni ko'rish") }
        } else {
            OutlinedTextField(
                comment ?: room.comment.orEmpty(), { onComment(it.take(500)) }, Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp),
                label = { Text("Izoh (ixtiyoriy)") }, maxLines = 3,
            )
            PhotoPicker(photo, onPhoto)
        }
    }
}
