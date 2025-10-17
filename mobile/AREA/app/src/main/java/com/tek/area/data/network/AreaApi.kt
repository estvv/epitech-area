package com.tek.area.data.network

import com.tek.area.BuildConfig
import com.tek.area.data.model.ActionReaction
import com.tek.area.data.model.Area
import com.tek.area.data.model.ErrorResponse
import com.tek.area.data.model.Service
import com.tek.area.data.preferences.AuthPreferences
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.post
import io.ktor.client.statement.HttpResponse
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.http.isSuccess
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

class AreaApi(private val authPreferences: AuthPreferences) {
    private val client = HttpClient(OkHttp) {
        install(ContentNegotiation) {
            json(Json {
                prettyPrint = true
                isLenient = true
                ignoreUnknownKeys = true
            })
        }
    }

    private val baseUrl = BuildConfig.API_BASE_URL

    private fun getAuthHeader(): String? {
        val token = authPreferences.getUserToken() ?: return null
        return "authcookie=$token"
    }

    suspend fun getAreas(): ApiResult<List<Area>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")

        return try {
            val response: HttpResponse = client.get("$baseUrl/areas") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val areas = response.body<List<Area>>()
                ApiResult.Success(areas)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    private suspend fun postAreaAction(areaId: Int, action: String): ApiResult<Unit> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")

        return try {
            val response: HttpResponse = client.post("$baseUrl/areas/$areaId/$action") {
                contentType(ContentType.Application.Json)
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
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun enableArea(areaId: Int): ApiResult<Unit> {
        return postAreaAction(areaId, "enable")
    }

    suspend fun disableArea(areaId: Int): ApiResult<Unit> {
        return postAreaAction(areaId, "disable")
    }

    suspend fun getServices(): ApiResult<List<Service>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")

        return try {
            val response: HttpResponse = client.get("$baseUrl/services") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val services = response.body<List<Service>>()
                ApiResult.Success(services)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    private suspend fun getActionsOrReactions(
        serviceId: String,
        endpointType: String
    ): ApiResult<List<ActionReaction>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")

        return try {
            val response: HttpResponse = client.get("$baseUrl/services/$serviceId/$endpointType") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val data = response.body<List<ActionReaction>>()
                ApiResult.Success(data)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun getServiceActions(serviceId: String): ApiResult<List<ActionReaction>> {
        return getActionsOrReactions(serviceId, "actions")
    }

    suspend fun getServiceReactions(serviceId: String): ApiResult<List<ActionReaction>> {
        return getActionsOrReactions(serviceId, "reactions")
    }
}
