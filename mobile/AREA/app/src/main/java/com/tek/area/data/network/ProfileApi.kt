package com.tek.area.data.network

import com.tek.area.BuildConfig
import com.tek.area.data.model.ErrorResponse
import com.tek.area.data.model.SaveApiKeyRequest
import com.tek.area.data.model.UpdateUserResponse
import com.tek.area.data.model.User
import com.tek.area.data.model.UserServiceStatus
import com.tek.area.data.preferences.AuthPreferences
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.delete
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.parameter
import io.ktor.client.request.patch
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.HttpResponse
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.http.isSuccess
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

class ProfileApi(private val authPreferences: AuthPreferences) {
    private val client = HttpClient(OkHttp) {
        install(ContentNegotiation) {
            json(Json {
                prettyPrint = true
                isLenient = true
                ignoreUnknownKeys = true
            })
        }
    }

    private fun getBaseUrl(): String {
        return (authPreferences.getApiBaseUrl() ?: BuildConfig.API_BASE_URL) + "/api"
    }

    private fun getAuthHeader(): String? {
        val token = authPreferences.getUserToken() ?: return null
        return "authcookie=$token"
    }

    suspend fun getUserInfo(): ApiResult<User> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.get("$baseUrl/users/me") {
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val user = response.body<User>()
                ApiResult.Success(user)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun updateUserProfile(name: String, password: String?): ApiResult<UpdateUserResponse> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.patch("$baseUrl/users/me") {
                header("Cookie", authHeader)
                parameter("name", name)
                if (!password.isNullOrBlank()) {
                    parameter("password", password)
                }
            }

            if (response.status.isSuccess()) {
                val responseWrapper = response.body<UpdateUserResponse>()
                ApiResult.Success(responseWrapper)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun getUserServices(): ApiResult<List<UserServiceStatus>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.get("$baseUrl/users/services") { // Endpoint path
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val services = response.body<List<UserServiceStatus>>()
                ApiResult.Success(services)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred fetching services")
        }
    }

    suspend fun saveApiKey(serviceCode: String, apiKey: String): ApiResult<Unit> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.post("$baseUrl/services/$serviceCode/api-key") {
                header("Cookie", authHeader)
                contentType(ContentType.Application.Json)
                setBody(SaveApiKeyRequest(api_key = apiKey))
            }

            if (response.status.isSuccess()) {
                ApiResult.Success(Unit)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Failed to save API key")
        }
    }

    suspend fun disconnectService(serviceCode: String): ApiResult<Unit> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse =
                client.delete("$baseUrl/services/$serviceCode/disconnect") {
                    header("Cookie", authHeader)
                }

            if (response.status.isSuccess()) {
                ApiResult.Success(Unit)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Failed to disconnect service")
        }
    }
}
