import java.util.Base64
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

// local.properties (repoga kirmaydi) yoki CI muhit o'zgaruvchilari.
val localProperties = Properties().apply {
    rootProject.file("local.properties").takeIf { it.exists() }?.inputStream()?.use(::load)
}
fun setting(name: String): String? =
    localProperties.getProperty(name) ?: System.getenv(name.replace('.', '_').uppercase())

val supabaseUrl = setting("supabase.url")
val supabaseKey = setting("supabase.anonKey")

android {
    namespace = "com.talabalar.turarjoy"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.talabalar.turarjoy"
        minSdk = 24
        targetSdk = 36
        versionCode = 2
        versionName = "1.1"
        buildConfigField("String", "SUPABASE_URL", "\"${supabaseUrl ?: "http://10.0.2.2:54321"}\"")
        buildConfigField("String", "SUPABASE_ANON_KEY", "\"${supabaseKey.orEmpty()}\"")
    }

    signingConfigs {
        setting("release.storeFile")?.let { path ->
            create("release") {
                storeFile = file(path)
                storePassword = setting("release.storePassword")
                keyAlias = setting("release.keyAlias")
                keyPassword = setting("release.keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.findByName("release")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    kotlinOptions { jvmTarget = "11" }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

// Sozlanmagan ilova mijozga chiqib ketmasin.
gradle.taskGraph.whenReady {
    if (allTasks.any { it.project == project && it.name in setOf("assembleRelease", "bundleRelease") }) {
        require(supabaseUrl?.startsWith("https://") == true && !supabaseKey.isNullOrBlank()) {
            "Release uchun local.properties ga supabase.url (https) va supabase.anonKey yozing (README)"
        }
        val jwtPayload = supabaseKey.takeIf { it.startsWith("eyJ") }?.split(".")?.getOrNull(1)
            ?.let { String(Base64.getUrlDecoder().decode(it)) }.orEmpty()
        require(!supabaseKey.startsWith("sb_secret_") && "service_role" !in jwtPayload) {
            "supabase.anonKey ga maxfiy kalit yozilgan. Ochiq kalitni qo'ying"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)
    implementation(libs.play.services.location)

    testImplementation(libs.junit)
    // android.jar dagi org.json unit testda bo'sh stub, haqiqiysi kerak.
    testImplementation(libs.org.json)
}
