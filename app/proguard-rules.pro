# Keep WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-keepattributes JavascriptInterface
-keepattributes *Annotation*

-dontwarn android.webkit.**
-keep class android.webkit.** { *; }

# Keep JavaScript interface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Activity
-keep class * extends android.app.Activity
-keep class * extends androidx.fragment.app.Fragment

# Keep Kotlin classes
-keep class com.talabalar.turarjoy.** { *; }
-keepnames class * extends java.lang.Enum