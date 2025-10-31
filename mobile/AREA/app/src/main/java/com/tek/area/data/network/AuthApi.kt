package com.tek.area.data.network

import com.tek.area.data.model.ErrorResponse
import com.tek.area.data.model.ForgotPasswordRequest
import com.tek.area.data.model.LoginRequest
import com.tek.area.data.model.LoginResponse
import com.tek.area.data.model.RefreshTokenResponse
import com.tek.area.data.model.RegisterRequest
import com.tek.area.data.model.RegisterResponse
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.HttpResponse
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.http.isSuccess
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

sealed class ApiResult<out T> {
    data class Success<out T>(val data: T) : ApiResult<T>()
    data class Error(val message: String) : ApiResult<Nothing>()
}

class AuthApi {
    private val client = HttpClient(OkHttp) {
        install(ContentNegotiation) {
            json(Json {
                prettyPrint = true
                isLenient = true
                ignoreUnknownKeys = true
            })
        }
    }

    suspend fun validateServer(baseUrl: String): ApiResult<Unit> {
        return try {
            val response: HttpResponse = client.get("$baseUrl/about.json")

            if (response.status.isSuccess()) {
                ApiResult.Success(Unit)
            } else {
                ApiResult.Error("Server validation failed: Status code ${response.status.value}")
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Server validation failed: Cannot reach server")
        }
    }

    suspend fun login(baseUrl: String, request: LoginRequest): ApiResult<LoginResponse> {
        return try {
            val response: HttpResponse = client.post("$baseUrl/api/auth/login") {
                contentType(ContentType.Application.Json)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val authResponse = response.body<LoginResponse>()
                ApiResult.Success(authResponse)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun register(baseUrl: String, request: RegisterRequest): ApiResult<RegisterResponse> {
        return try {
            val response: HttpResponse = client.post("$baseUrl/api/auth/register") {
                contentType(ContentType.Application.Json)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val authResponse = response.body<RegisterResponse>()
                ApiResult.Success(authResponse)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun refreshToken(
        baseUrl: String,
        serviceCode: String,
        currentToken: String
    ): ApiResult<RefreshTokenResponse> {
        return try {
            val response: HttpResponse =
                client.get("$baseUrl/api/services/$serviceCode/refresh_token") {
                    header("Cookie", "authcookie=$currentToken")
                }

            if (response.status.isSuccess()) {
                val refreshResponse =
                    response.body<RefreshTokenResponse>()
                ApiResult.Success(refreshResponse)
            } else {
                val errorBody = response.bodyAsText()
                try {
                    val errorResponse = Json.decodeFromString<ErrorResponse>(errorBody)
                    ApiResult.Error(errorResponse.error)
                } catch (_: Exception) {
                    ApiResult.Error("Refresh token failed (${response.status.value})")
                }
            }
        } catch (e: Exception) {
            ApiResult.Error(e.message ?: "Token refresh failed")
        }
    }

    suspend fun forgotPassword(baseUrl: String, request: ForgotPasswordRequest): ApiResult<Unit> {
        return try {
            val response: HttpResponse = client.post("$baseUrl/api/auth/forgot-password") {
                contentType(ContentType.Application.Json)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                ApiResult.Success(Unit)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }
}
