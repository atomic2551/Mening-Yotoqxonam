package com.talabalar.turarjoy.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

val Blue = Color(0xFF2563EB)
val Indigo = Color(0xFF4F46E5)
val Teal = Color(0xFF14B8A6)
val Cyan = Color(0xFF0891B2)
val Green = Color(0xFF22C55E)
val Red = Color(0xFFEF4444)
val Amber = Color(0xFFF59E0B)
val Gold = Color(0xFFCA8A04)
val Violet = Color(0xFF9333EA)
val Slate = Color(0xFF6B7280)

private val Light = lightColorScheme(
    primary = Blue, onPrimary = Color.White, primaryContainer = Color(0xFFDBEAFE), onPrimaryContainer = Color(0xFF1D4ED8),
    secondaryContainer = Color(0xFFE0E7FF), onSecondaryContainer = Color(0xFF111827),
    background = Color(0xFFF9FAFB), onBackground = Color(0xFF111827), surface = Color.White, onSurface = Color(0xFF111827),
    onSurfaceVariant = Slate, surfaceVariant = Color(0xFFF3F4F6), surfaceContainer = Color(0xFFEAF0FD), surfaceContainerHigh = Color.White,
    outline = Color(0xFFD1D5DB), outlineVariant = Color(0xFFE5E7EB), error = Color(0xFFDC2626),
)
private val Dark = darkColorScheme(
    primary = Color(0xFF60A5FA), onPrimary = Color(0xFF0B1220), primaryContainer = Color(0xFF1D4ED8), onPrimaryContainer = Color.White,
    secondaryContainer = Color(0xFF1D4ED8), onSecondaryContainer = Color.White,
    background = Color(0xFF141824), onBackground = Color.White, surface = Color(0xFF1E2433), onSurface = Color.White,
    onSurfaceVariant = Color(0xFF9CA3AF), surfaceVariant = Color(0xFF2A3144), surfaceContainer = Color(0xFF1F2A44), surfaceContainerHigh = Color(0xFF1E2433),
    outline = Color(0xFF4B5563), outlineVariant = Color(0xFF374151), error = Color(0xFFF87171),
)

/** Kirish sahifasi foni; ustidagi matn har doim oq. */
val BrandGradient = Brush.verticalGradient(listOf(Color(0xFF1E3A8A), Color(0xFF3730A3), Indigo))

@Composable
fun MeningYotoqxonamTheme(dark: Boolean, content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (dark) Dark else Light, content = content)
}
