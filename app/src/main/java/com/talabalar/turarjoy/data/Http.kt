package com.talabalar.turarjoy.data

import java.net.HttpURLConnection
import java.net.URL

data class HttpResponse(val status: Int, val body: String)

fun interface Http {
    fun send(method: String, url: String, headers: Map<String, String>, body: String?): HttpResponse
}

object UrlConnectionHttp : Http {
    override fun send(method: String, url: String, headers: Map<String, String>, body: String?): HttpResponse {
        val connection = URL(url).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = 15_000
            connection.readTimeout = 20_000
            headers.forEach(connection::setRequestProperty)
            if (body != null) {
                connection.doOutput = true
                connection.outputStream.use { it.write(body.toByteArray()) }
            }
            val status = connection.responseCode
            val stream = if (status < 400) connection.inputStream else connection.errorStream
            return HttpResponse(status, stream?.bufferedReader()?.use { it.readText() }.orEmpty())
        } finally {
            connection.disconnect()
        }
    }
}
