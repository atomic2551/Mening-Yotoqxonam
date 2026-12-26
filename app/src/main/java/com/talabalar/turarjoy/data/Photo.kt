package com.talabalar.turarjoy.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.IOException
import kotlin.math.max

private const val MAX_SIDE = 1024
private const val MAX_BASE64 = 400_000

/** Tanlangan rasmni kichraytirib, base64 JPEG qiladi. O'qib bo'lmasa INVALID_PHOTO. Fon oqimida chaqiring. */
fun encodePhoto(context: Context, uri: Uri): String {
    val bitmap = try { decode(context, uri) } catch (_: IOException) { null } ?: throw BackendException("INVALID_PHOTO")
    for (quality in intArrayOf(75, 55, 35)) {
        val bytes = ByteArrayOutputStream().also { bitmap.compress(Bitmap.CompressFormat.JPEG, quality, it) }.toByteArray()
        val text = Base64.encodeToString(bytes, Base64.NO_WRAP)
        if (text.length <= MAX_BASE64) return text
    }
    throw BackendException("INVALID_PHOTO")
}

fun decodePhoto(base64: String): Bitmap? = Base64.decode(base64, Base64.DEFAULT).let { BitmapFactory.decodeByteArray(it, 0, it.size) }

private fun decode(context: Context, uri: Uri): Bitmap? {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        // Kamera burilishini ham o'zi to'g'rilaydi.
        return ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver, uri)) { decoder, info, _ ->
            val scale = max(info.size.width, info.size.height).toFloat() / MAX_SIDE
            if (scale > 1) decoder.setTargetSize(max(1, (info.size.width / scale).toInt()), max(1, (info.size.height / scale).toInt()))
            decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        }
    }
    fun open() = context.contentResolver.openInputStream(uri) ?: throw IOException()
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    open().use { BitmapFactory.decodeStream(it, null, bounds) }
    var sample = 1
    while (max(bounds.outWidth, bounds.outHeight) / sample > MAX_SIDE) sample *= 2
    return open().use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) }
}
