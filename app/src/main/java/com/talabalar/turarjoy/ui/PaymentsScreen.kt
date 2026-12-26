package com.talabalar.turarjoy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.Charge
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Red

/** Pul o'tkazilmaydi: admin qabul qilingan to'lovni qayd etadi, sardor va talaba faqat ko'radi. */
@Composable
internal fun PaymentsScreen(state: UiState, home: Home, onSetPaid: (Charge, Boolean) -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var tab by rememberSaveable { mutableIntStateOf(0) }
    var confirming by remember { mutableStateOf<Charge?>(null) }
    val charges = state.charges
    val shown = charges?.items.orEmpty().filter { it.paid == (tab == 1) && matches(query, it.name, it.room) }
    val debts = charges?.debtCount ?: 0
    val paid = charges?.paidCount ?: 0

    ListScreen("To'lovlar") {
        item {
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(8.dp)) {
                Total("To'langan", charges?.paidSum, Green)
                Total("Qarzdor", charges?.debtSum, Red)
            }
        }
        if (home.isManager) item { SearchField(query) { query = it } }
        item { Tabs(if (home.isManager) listOf("Qarzdorlar ($debts)", "To'langanlar ($paid)") else listOf("Mening qarzlarim ($debts)", "To'langanlarim ($paid)"), tab) { tab = it } }
        if (shown.isEmpty()) item { EmptyState(charges != null, state.loading, Icons.Filled.CreditCard, "To'lov topilmadi") }
        if (tab == 1 && shown.isNotEmpty() && charges!!.items.count { it.paid } < paid) item { Secondary("Oxirgi 500 ta yozuv ko'rsatilgan") }
        items(shown, key = { it.userId + it.month }) { charge ->
            Panel {
                InfoRow(
                    if (home.isManager) charge.name else formatMonth(charge.month),
                    "${charge.floor}-qavat | ${charge.room}-xona" + if (home.isManager) "\n" + formatMonth(charge.month) else "",
                    leading = { IconTile(if (charge.paid) Icons.Filled.CheckCircle else Icons.Filled.Warning, if (charge.paid) Green else Red) },
                    trailing = {
                        Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(formatSum(charge.amount), style = MaterialTheme.typography.titleSmall)
                            PaidPill(charge.paid)
                        }
                    },
                )
                if (home.isAdmin) {
                    if (charge.paid) TextButton({ confirming = charge }, enabled = !state.busy) { Text("Bekor qilish", color = MaterialTheme.colorScheme.error) }
                    else BusyButton("To'langan deb belgilash", busy = false, enabled = !state.busy, icon = Icons.Filled.CheckCircle, color = Color(0xFF15803D)) { confirming = charge }
                }
            }
        }
    }
    confirming?.let { charge ->
        AlertDialog(
            { confirming = null }, containerColor = MaterialTheme.colorScheme.surface,
            title = { Text(if (charge.paid) "To'lov bekor qilinsinmi?" else "To'lov qabul qilindimi?") },
            text = { Text("${charge.name}\n${formatMonth(charge.month)}, ${formatSum(charge.amount)}") },
            confirmButton = {
                TextButton({
                    onSetPaid(charge, !charge.paid)
                    confirming = null
                }) { Text(if (charge.paid) "Bekor qilish" else "Ha, to'langan") }
            },
            dismissButton = { TextButton({ confirming = null }) { Text("Yopish") } },
        )
    }
}

@Composable
private fun RowScope.Total(label: String, amount: Long?, color: Color) {
    Column(Modifier.weight(1f).background(color.copy(alpha = 0.14f), RoundedCornerShape(14.dp)).padding(12.dp)) {
        Secondary(label)
        Text(amount?.let(::formatSum) ?: "...", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
    }
}
