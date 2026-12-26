package com.talabalar.turarjoy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Login
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.talabalar.turarjoy.ui.theme.BrandGradient

@Composable
internal fun LoginScreen(state: UiState, onLogin: (String, String) -> Unit) {
    var email by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var visible by remember { mutableStateOf(false) }
    Column(
        Modifier.fillMaxSize().background(BrandGradient).drawBehind {
            val circle = Color.White.copy(alpha = 0.07f)
            drawCircle(circle, 76.dp.toPx(), Offset(36.dp.toPx(), 70.dp.toPx()))
            drawCircle(circle, 60.dp.toPx(), Offset(size.width * 0.66f, 194.dp.toPx()))
            drawCircle(circle, 90.dp.toPx(), Offset(size.width, size.height * 0.72f))
            drawCircle(circle, 70.dp.toPx(), Offset(0f, size.height * 0.9f))
        }.systemBarsPadding().imePadding().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 56.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Logo(84.dp)
        Spacer(Modifier.height(18.dp))
        Text("Mening Yotoqxonam", color = Color.White, style = MaterialTheme.typography.headlineSmall)
        Text("Boshqaruv Tizimi", color = Color.White.copy(alpha = 0.85f))
        Spacer(Modifier.height(32.dp))
        Panel {
            Text("Tizimga kirish", style = MaterialTheme.typography.titleLarge)
            Secondary("Saytda ochgan hisobingiz bilan kiring")
            OutlinedTextField(
                email, { email = it }, Modifier.fillMaxWidth(), label = { Text("Email") }, singleLine = true, shape = RoundedCornerShape(14.dp),
                leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            )
            OutlinedTextField(
                password, { password = it }, Modifier.fillMaxWidth(), label = { Text("Parol") }, singleLine = true, shape = RoundedCornerShape(14.dp),
                leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
                trailingIcon = {
                    IconButton({ visible = !visible }) {
                        Icon(if (visible) Icons.Filled.VisibilityOff else Icons.Filled.Visibility, if (visible) "Parolni yashirish" else "Parolni ko'rsatish")
                    }
                },
                visualTransformation = if (visible) VisualTransformation.None else PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            )
            ErrorText(state.error)
            BusyButton("Kirish", state.busy, enabled = email.isNotBlank() && password.isNotEmpty(), icon = Icons.AutoMirrored.Filled.Login) { onLogin(email, password) }
        }
    }
}
