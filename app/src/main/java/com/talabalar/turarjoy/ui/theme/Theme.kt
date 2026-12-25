package com.talabalar.turarjoy.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val Light = lightColorScheme(primary = Color(0xFF2563EB), onPrimary = Color.White)
private val Dark = darkColorScheme(primary = Color(0xFF93B4FF), onPrimary = Color(0xFF002A78))

@Composable
fun MeningYotoqxonamTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (isSystemInDarkTheme()) Dark else Light, content = content)
}
