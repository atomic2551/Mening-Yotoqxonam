package com.talabalar.turarjoy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.Bed
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CleaningServices
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MoneyOff
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.data.FloorInfo
import com.talabalar.turarjoy.data.Home
import com.talabalar.turarjoy.data.Residence
import com.talabalar.turarjoy.ui.theme.Amber
import com.talabalar.turarjoy.ui.theme.Blue
import com.talabalar.turarjoy.ui.theme.Gold
import com.talabalar.turarjoy.ui.theme.Green
import com.talabalar.turarjoy.ui.theme.Indigo
import com.talabalar.turarjoy.ui.theme.Red
import com.talabalar.turarjoy.ui.theme.Slate
import com.talabalar.turarjoy.ui.theme.Teal
import com.talabalar.turarjoy.ui.theme.Violet

private class Action(val label: String, val icon: ImageVector, val color: Color, val target: Screen)

@Composable
internal fun HomeScreen(state: UiState, home: Home, viewModel: AppViewModel, go: (Screen) -> Unit) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Xush kelibsiz, ${home.name.substringBefore(' ')}! 👋", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge)
            IconButton(viewModel::refresh) { Icon(Icons.Filled.Refresh, contentDescription = "Yangilash") }
        }
        if (home.dormitories.size > 1) {
            Chips(home.dormitories.map { it.id to it.name }, home.dormitoryId.orEmpty(), viewModel::selectDormitory)
        }
        when {
            home.isManager && home.dormitoryId != null -> ManagerHome(state, home, go)
            home.residence != null -> StudentHome(state, home.residence, go)
            else -> Panel {
                Text(if (home.isAdmin) "Hali yotoqxona qo'shilmagan" else "Siz hali yotoqxonaga joylashmagansiz", style = MaterialTheme.typography.titleMedium)
                Text(if (home.isAdmin) "Yotoqxona va xonalarni saytda qo'shing." else "Saytda ariza yuboring. Tasdiqlangach, barcha bo'limlar shu yerda ochiladi.")
            }
        }
    }
}

@Composable
private fun ManagerHome(state: UiState, home: Home, go: (Screen) -> Unit) {
    val overview = state.overview
    val floors = overview?.floors.orEmpty()
    Text(
        home.leadFloor?.let { "$it-qavat boshqaruvi" } ?: "Barcha qavatlar boshqaruvi",
        color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
    CardRow {
        StatCard(Icons.Filled.People, Blue, "Jami talabalar", overview?.let { "${floors.sumOf(FloorInfo::residents)}" }, home.leadFloor?.let { "$it-qavat" } ?: "${floors.size} ta qavat") { go(Screen.Residents) }
        StatCard(Icons.Filled.MoneyOff, Red, "Qarzdorlik", overview?.let { formatSum(floors.sumOf(FloorInfo::debt)) }, "To'lanmagan") { go(Screen.Payments) }
    }
    CardRow {
        StatCard(Icons.Filled.Forum, Amber, "Murojaatlar", overview?.let { "${it.openRequests}" }, "Ko'rib chiqilmagan") { go(Screen.Requests) }
        StatCard(Icons.Filled.Star, Gold, "Tozalik bali", overview?.let { it.cleanScore?.let { score -> "$score/5" } ?: "Baho yo'q" }, "30 kunlik o'rtacha") { go(Screen.Cleanliness) }
    }
    if (home.isAdmin && floors.isNotEmpty()) {
        Text("Qavatlar bo'yicha", style = MaterialTheme.typography.titleMedium)
        Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(10.dp)) { floors.forEach { FloorCard(it) { go(Screen.Floors) } } }
    }
    QuickActions(
        listOfNotNull(
            Action("Davomat", Icons.Filled.CheckCircle, Green, Screen.Attendance),
            Action("Tozalik", Icons.Filled.Star, Gold, Screen.Cleanliness),
            Action("Xabarnoma", Icons.Filled.Notifications, Indigo, Screen.Notices),
            Action("Navbatchilik", Icons.Filled.CleaningServices, Teal, Screen.Duties),
            if (home.isAdmin) Action("Qavatlar", Icons.Filled.Apartment, Blue, Screen.Floors)
            else Action("O'z davomatim", Icons.Filled.LocationOn, Blue, Screen.CheckIn),
        ),
        go,
    )
}

@Composable
private fun StudentHome(state: UiState, residence: Residence, go: (Screen) -> Unit) {
    val charges = state.charges
    val duty = state.duties?.firstOrNull { it.today }
    val unread = state.notices?.count { !it.read }
    RoomCard(residence)
    if (duty?.mine == true && !duty.done) {
        Panel(onClick = { go(Screen.Duties) }) {
            InfoRow("Bugun sizning xonangiz navbatchi!", "Tozalab bo'lgach, hisobot topshiring.", { IconTile(Icons.Filled.CleaningServices, Amber) })
        }
    }
    CardRow {
        StatCard(Icons.Filled.CheckCircle, Green, "To'langan", charges?.let { formatSum(it.paidSum) }, "${charges?.paidCount ?: 0} oy") { go(Screen.Payments) }
        StatCard(Icons.Filled.Warning, Red, "Qarzdorlik", charges?.let { formatSum(it.debtSum) }, "${charges?.debtCount ?: 0} oy") { go(Screen.Payments) }
    }
    CardRow {
        StatCard(
            Icons.Filled.CleaningServices, Blue, "Navbatchilik",
            state.duties?.let { if (duty?.mine != true) "Bugun emas" else if (duty.done) "Bajarildi" else "Bugun" },
            duty?.let { "Bugun: ${it.room}-xona" }.orEmpty(),
        ) { go(Screen.Duties) }
        StatCard(Icons.Filled.Notifications, Slate, "Xabarnomalar", unread?.let { if (it > 0) "$it ta yangi" else "Yo'q" }, "") { go(Screen.Notices) }
    }
    QuickActions(
        listOf(
            Action("Davomat", Icons.Filled.LocationOn, Green, Screen.CheckIn),
            Action("Murojaat yuborish", Icons.Filled.Forum, Violet, Screen.Requests),
            Action("Navbatchilik", Icons.Filled.CleaningServices, Teal, Screen.Duties),
        ),
        go,
    )
    if (!charges?.items.isNullOrEmpty()) {
        Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
            Text("To'lov holati", style = MaterialTheme.typography.titleMedium)
            TextButton({ go(Screen.Payments) }) { Text("Barchasi") }
        }
        Panel {
            charges!!.items.take(6).forEachIndexed { index, item ->
                if (index > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
                    Text(formatMonth(item.month), Modifier.weight(1f))
                    Text(formatSum(item.amount))
                    PaidPill(item.paid)
                }
            }
        }
    }
}

@Composable
internal fun PaidPill(paid: Boolean) = if (paid) Pill("To'langan", Green) else Pill("Qarzdor", Red)

@Composable
private fun RoomCard(residence: Residence) {
    Row(
        Modifier.fillMaxWidth().background(Brush.horizontalGradient(listOf(Blue, Indigo)), RoundedCornerShape(22.dp)).padding(20.dp),
        Arrangement.spacedBy(14.dp), Alignment.CenterVertically,
    ) {
        Column(
            Modifier.size(56.dp).background(Color.White.copy(alpha = 0.2f), RoundedCornerShape(16.dp)),
            Arrangement.Center, Alignment.CenterHorizontally,
        ) { Icon(Icons.Filled.Home, contentDescription = null, Modifier.size(30.dp), tint = Color.White) }
        Column {
            Text(residence.dormitory, color = Color.White.copy(alpha = 0.9f), style = MaterialTheme.typography.bodyMedium)
            Text("${residence.room}-xona", color = Color.White, style = MaterialTheme.typography.headlineSmall)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.Apartment, contentDescription = null, Modifier.size(16.dp), tint = Color.White)
                Text("${residence.floor}-qavat", color = Color.White, style = MaterialTheme.typography.bodySmall)
                residence.bed?.let {
                    Icon(Icons.Filled.Bed, contentDescription = null, Modifier.padding(start = 8.dp).size(16.dp), tint = Color.White)
                    Text("$it-joy", color = Color.White, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
private fun CardRow(content: @Composable RowScope.() -> Unit) =
    Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), Arrangement.spacedBy(10.dp), content = content)

@Composable
private fun RowScope.StatCard(icon: ImageVector, color: Color, label: String, value: String?, hint: String, onClick: () -> Unit) {
    Panel(Modifier.weight(1f).fillMaxHeight(), onClick) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            IconTile(icon, color, 40.dp)
            Secondary(label)
        }
        Text(value ?: "...", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        if (hint.isNotEmpty()) Secondary(hint)
    }
}

@Composable
private fun FloorCard(info: FloorInfo, onClick: () -> Unit) {
    Panel(Modifier.width(190.dp), onClick) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            IconTile(Icons.Filled.Apartment, Blue, 32.dp)
            Text("${info.floor}-qavat", style = MaterialTheme.typography.titleSmall)
        }
        FloorLine("Talabalar:", "${info.residents}")
        FloorLine("Qarzdorlik:", formatSum(info.debt).removeSuffix(" so'm"), if (info.debt > 0) MaterialTheme.colorScheme.error else null)
        FloorLine("Navbatchi:", info.dutyRoom?.let { "$it-xona" + if (info.dutyDone) " ✓" else "" } ?: "—", MaterialTheme.colorScheme.primary)
    }
}

@Composable
private fun FloorLine(label: String, value: String, color: Color? = null) {
    Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) {
        Secondary(label)
        Text(value, color = color ?: MaterialTheme.colorScheme.onSurface, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun QuickActions(actions: List<Action>, go: (Screen) -> Unit) {
    Text("Tezkor amallar", style = MaterialTheme.typography.titleMedium)
    Row(Modifier.horizontalScroll(rememberScrollState()).height(IntrinsicSize.Min), Arrangement.spacedBy(10.dp)) {
        actions.forEach { action ->
            Panel(Modifier.width(124.dp).fillMaxHeight(), { go(action.target) }) {
                Icon(action.icon, contentDescription = null, Modifier.size(28.dp), tint = action.color)
                Text(action.label, style = MaterialTheme.typography.labelLarge)
            }
        }
    }
}
