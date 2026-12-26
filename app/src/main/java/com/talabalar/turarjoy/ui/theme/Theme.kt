package com.talabalar.turarjoy.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

private val Light = lightColorScheme(
    primary = Color(0xFF4338CA), onPrimary = Color.White,
    secondaryContainer = Color(0xFFE0E7FF), onSecondaryContainer = Color(0xFF312E81),
    background = Color(0xFFF5F6FB), surface = Color.White, surfaceContainer = Color.White,
)
private val Dark = darkColorScheme(
    primary = Color(0xFFA5B4FC), onPrimary = Color(0xFF1E1B4B),
    secondaryContainer = Color(0xFF3730A3), onSecondaryContainer = Color(0xFFE0E7FF),
    background = Color(0xFF0F1020), surface = Color(0xFF1B1D33), surfaceContainer = Color(0xFF1B1D33),
)

/** Kirish sahifasi va sarlavha foni; ustidagi matn har doim oq. */
val BrandGradient = Brush.verticalGradient(listOf(Color(0xFF1E3A8A), Color(0xFF3730A3), Color(0xFF4F46E5)))

@Composable
fun MeningYotoqxonamTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (isSystemInDarkTheme()) Dark else Light, content = content)
}

@Composable
fun successColor() = if (isSystemInDarkTheme()) Color(0xFF6EE7A0) else Color(0xFF15803D)

@Composable
fun warningColor() = if (isSystemInDarkTheme()) Color(0xFFFCD34D) else Color(0xFFB45309)
