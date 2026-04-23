package com.example.meningyotoqxonam

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.example.meningyotoqxonam.attendance.AttendanceScreen
import com.example.meningyotoqxonam.ui.theme.MeningYotoqxonamTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MeningYotoqxonamTheme {
                AttendanceScreen()
            }
        }
    }
}
