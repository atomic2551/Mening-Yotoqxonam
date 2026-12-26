package com.talabalar.turarjoy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@Composable
internal fun Logo(size: Dp) {
    Box(
        Modifier.size(size).background(Color.White.copy(alpha = 0.18f), RoundedCornerShape(size / 3.6f)),
        contentAlignment = Alignment.Center,
    ) { Icon(Icons.Filled.Apartment, contentDescription = null, Modifier.size(size / 2), tint = Color.White) }
}

/** Bo'lim sarlavhasi va ro'yxati. Barcha ichki ekranlar shu qolipda. */
@Composable
internal fun ListScreen(
    title: String, onBack: (() -> Unit)? = null, action: @Composable () -> Unit = {}, bottom: @Composable () -> Unit = {},
    content: LazyListScope.() -> Unit,
) {
    Column(Modifier.fillMaxSize().imePadding()) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
            if (onBack != null) IconButton(onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Orqaga") }
            Text(title, Modifier.weight(1f), style = MaterialTheme.typography.titleLarge)
            action()
        }
        LazyColumn(
            Modifier.weight(1f).fillMaxWidth(), contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp), content = content,
        )
        bottom()
    }
}

@Composable
internal fun Panel(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    val shape = RoundedCornerShape(18.dp)
    val colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    val elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    val body: @Composable ColumnScope.() -> Unit = {
        Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = content)
    }
    if (onClick == null) Card(modifier.fillMaxWidth(), shape = shape, colors = colors, elevation = elevation, content = body)
    else Card(onClick, modifier.fillMaxWidth(), shape = shape, colors = colors, elevation = elevation, content = body)
}

/** Rangli katakdagi belgi. Rang yolg'iz ma'no bermaydi, yonida doim matn bor. */
@Composable
internal fun IconTile(icon: ImageVector, color: Color, size: Dp = 44.dp) {
    Box(Modifier.size(size).background(color.copy(alpha = 0.16f), RoundedCornerShape(size / 3.6f)), Alignment.Center) {
        Icon(icon, contentDescription = null, Modifier.size(size / 1.9f), tint = color)
    }
}

@Composable
internal fun Pill(text: String, color: Color) {
    Text(
        text, Modifier.background(color.copy(alpha = 0.16f), RoundedCornerShape(50)).padding(horizontal = 10.dp, vertical = 4.dp),
        color = MaterialTheme.colorScheme.onSurface, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold,
    )
}

@Composable
internal fun Avatar(name: String, size: Dp = 44.dp) {
    Box(Modifier.size(size).background(MaterialTheme.colorScheme.primaryContainer, CircleShape), Alignment.Center) {
        Text(
            name.trim().take(1).uppercase(), color = MaterialTheme.colorScheme.onPrimaryContainer,
            style = if (size > 60.dp) MaterialTheme.typography.headlineMedium else MaterialTheme.typography.titleMedium,
        )
    }
}

/** Belgi yoki rasm, ikki qatorli matn va o'ng tomondagi qo'shimcha. */
@Composable
internal fun InfoRow(title: String, subtitle: String, leading: @Composable () -> Unit, trailing: @Composable () -> Unit = {}) {
    Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp), Alignment.CenterVertically) {
        leading()
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            if (subtitle.isNotEmpty()) Secondary(subtitle)
        }
        trailing()
    }
}

@Composable
internal fun Secondary(text: String, modifier: Modifier = Modifier) =
    Text(text, modifier, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)

@Composable
internal fun Chips(options: List<Pair<String, String>>, selected: String, onSelect: (String) -> Unit) {
    Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(8.dp)) {
        options.forEach { (key, label) -> FilterChip(key == selected, { onSelect(key) }, { Text(label) }) }
    }
}

/** null: barcha qavatlar. Bitta qavat bo'lsa, tanlov ko'rsatilmaydi. */
@Composable
internal fun FloorChips(floors: List<Int>, selected: Int?, all: Boolean, onSelect: (Int?) -> Unit) {
    if (floors.size < 2) return
    Chips((if (all) listOf("" to "Barchasi") else emptyList()) + floors.map { "$it" to "$it-qavat" }, selected?.toString().orEmpty()) { onSelect(it.toIntOrNull()) }
}

@Composable
internal fun Tabs(labels: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    TabRow(selected, containerColor = MaterialTheme.colorScheme.surface, contentColor = MaterialTheme.colorScheme.primary) {
        labels.forEachIndexed { index, label -> Tab(index == selected, { onSelect(index) }, text = { Text(label) }) }
    }
}

@Composable
internal fun SearchField(query: String, onChange: (String) -> Unit) {
    OutlinedTextField(
        query, onChange, Modifier.fillMaxWidth(), singleLine = true, shape = RoundedCornerShape(14.dp),
        placeholder = { Text("Talaba qidirish...") }, leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
    )
}

/** [loaded] false bo'lsa, ro'yxat hali kelmagan. */
@Composable
internal fun EmptyState(loaded: Boolean, loading: Boolean, icon: ImageVector, title: String, hint: String = "") {
    Column(Modifier.fillMaxWidth().padding(vertical = 40.dp), Arrangement.spacedBy(8.dp), Alignment.CenterHorizontally) {
        if (!loaded) {
            if (loading) CircularProgressIndicator() else Text("Ma'lumot yuklanmadi.")
            return@Column
        }
        Box(Modifier.size(84.dp).background(MaterialTheme.colorScheme.surfaceVariant, CircleShape), Alignment.Center) {
            Icon(icon, contentDescription = null, Modifier.size(40.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Text(title, style = MaterialTheme.typography.titleMedium)
        if (hint.isNotEmpty()) Text(hint, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
    }
}

@Composable
internal fun ErrorText(text: String?) {
    if (text != null) Text(text, color = MaterialTheme.colorScheme.error)
}

@Composable
internal fun BusyButton(
    text: String, busy: Boolean, enabled: Boolean = true, icon: ImageVector? = null, color: Color = MaterialTheme.colorScheme.primary, onClick: () -> Unit,
) {
    val content = if (color == MaterialTheme.colorScheme.primary) MaterialTheme.colorScheme.onPrimary else Color.White
    Button(
        onClick, Modifier.fillMaxWidth().heightIn(min = 50.dp), enabled = enabled && !busy, shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(containerColor = color, contentColor = content),
    ) {
        if (busy) {
            CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp)
        } else {
            if (icon != null) {
                Icon(icon, contentDescription = null, Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
            }
            Text(text)
        }
    }
}

@Composable
internal fun FormDialog(
    icon: ImageVector, title: String, confirm: String, state: UiState, enabled: Boolean, onConfirm: () -> Unit, onDismiss: () -> Unit,
    content: @Composable ColumnScope.() -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = { Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary) },
        title = { Text(title) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), Arrangement.spacedBy(10.dp)) {
                content()
                ErrorText(state.error)
            }
        },
        confirmButton = { Button(onConfirm, enabled = enabled && !state.busy) { Text(if (state.busy) "Kuting..." else confirm) } },
        dismissButton = { TextButton(onDismiss) { Text("Bekor") } },
        containerColor = MaterialTheme.colorScheme.surface,
    )
}
