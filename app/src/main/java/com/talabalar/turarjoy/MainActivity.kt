package com.talabalar.turarjoy

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.talabalar.turarjoy.ui.App
import com.talabalar.turarjoy.ui.theme.MeningYotoqxonamTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { MeningYotoqxonamTheme { App() } }
    }
}
