package com.talabalar.turarjoy

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.talabalar.turarjoy.ui.App
import com.talabalar.turarjoy.ui.theme.MeningYotoqxonamTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Sarlavha har doim to'q rangda, shuning uchun holat satri belgilari oq.
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT))
        setContent { MeningYotoqxonamTheme { App() } }
    }
}
