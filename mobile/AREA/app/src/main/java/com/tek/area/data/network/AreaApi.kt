package com.tek.area.data.network

import com.tek.area.BuildConfig
import com.tek.area.data.model.ActionDetails
import com.tek.area.data.model.Area
import com.tek.area.data.model.AreaDetailsResponse
import com.tek.area.data.model.CreateActionRequest
import com.tek.area.data.model.CreateAreaRequest
import com.tek.area.data.model.CreateReactionRequest
import com.tek.area.data.model.ErrorResponse
import com.tek.area.data.model.ReactionDetails
import com.tek.area.data.model.ServiceActions
import com.tek.area.data.model.ServiceReactions
import com.tek.area.data.model.UpdateActionRequest
import com.tek.area.data.model.UpdateAreaRequest
import com.tek.area.data.model.UpdateReactionRequest
import com.tek.area.data.preferences.AuthPreferences
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.delete
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.client.request.post
import io.ktor.client.request.put
import io.ktor.client.request.setBody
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

    private fun getBaseUrl(): String {
        return (authPreferences.getApiBaseUrl() ?: BuildConfig.API_BASE_URL) + "/api"
    }

    private fun getAuthHeader(): String? {
        val token = authPreferences.getUserToken() ?: return null
        return "authcookie=$token"
    }

    suspend fun createArea(request: CreateAreaRequest): ApiResult<Area> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.post("$baseUrl/areas") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val newArea = response.body<Area>()
                ApiResult.Success(newArea)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun getAreas(): ApiResult<List<Area>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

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

    suspend fun getAreaDetails(areaId: Int): ApiResult<AreaDetailsResponse> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.get("$baseUrl/areas/$areaId") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val details = response.body<AreaDetailsResponse>()
                ApiResult.Success(details)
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
        val baseUrl = getBaseUrl()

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

    suspend fun getActions(): ApiResult<List<ServiceActions>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.get("$baseUrl/areas/all/actions") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val data = response.body<List<ServiceActions>>()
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

    suspend fun getReactions(): ApiResult<List<ServiceReactions>> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.get("$baseUrl/areas/all/reactions") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
            }

            if (response.status.isSuccess()) {
                val data = response.body<List<ServiceReactions>>()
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

    suspend fun createAreaAction(
        areaId: Int,
        request: CreateActionRequest
    ): ApiResult<ActionDetails> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.post("$baseUrl/areas/$areaId/actions") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val newAction = response.body<ActionDetails>()
                ApiResult.Success(newAction)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun createAreaReaction(
        areaId: Int,
        request: CreateReactionRequest
    ): ApiResult<ReactionDetails> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.post("$baseUrl/areas/$areaId/reactions") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val newReaction = response.body<ReactionDetails>()
                ApiResult.Success(newReaction)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "An unknown error occurred")
        }
    }

    suspend fun deleteArea(areaId: Int): ApiResult<Unit> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.delete("$baseUrl/areas/$areaId") {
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

    private suspend fun deleteAreaSubItem(
        areaId: Int,
        subItemId: Int,
        subItemType: String
    ): ApiResult<Unit> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse =
                client.delete("$baseUrl/areas/$areaId/$subItemType/$subItemId") {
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

    suspend fun deleteAreaAction(areaId: Int, actionId: Int): ApiResult<Unit> {
        return deleteAreaSubItem(areaId, actionId, "actions")
    }

    suspend fun deleteAreaReaction(areaId: Int, reactionId: Int): ApiResult<Unit> {
        return deleteAreaSubItem(areaId, reactionId, "reactions")
    }

    suspend fun updateArea(areaId: Int, request: UpdateAreaRequest): ApiResult<Area> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.put("$baseUrl/areas/$areaId") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val updatedArea = response.body<Area>()
                ApiResult.Success(updatedArea)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Failed to update AREA")
        }
    }

    suspend fun updateAreaAction(
        areaId: Int,
        actionId: Int,
        request: UpdateActionRequest
    ): ApiResult<ActionDetails> {
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")
        val baseUrl = getBaseUrl()

        return try {
            val response: HttpResponse = client.put("$baseUrl/areas/$areaId/actions/$actionId") {
                contentType(ContentType.Application.Json)
                header("Cookie", authHeader)
                setBody(request)
            }

            if (response.status.isSuccess()) {
                val updatedAction = response.body<ActionDetails>()
                ApiResult.Success(updatedAction)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Failed to update Action")
        }
    }

    suspend fun updateAreaReaction(
        areaId: Int,
        reactionId: Int,
        request: UpdateReactionRequest
    ): ApiResult<ReactionDetails> {
        val baseUrl = getBaseUrl()
        val authHeader = getAuthHeader() ?: return ApiResult.Error("User not logged in")

        return try {
            val response: HttpResponse =
                client.put("$baseUrl/areas/$areaId/reactions/$reactionId") {
                    contentType(ContentType.Application.Json)
                    header("Cookie", authHeader)
                    setBody(request)
                }

            if (response.status.isSuccess()) {
                val updatedReaction = response.body<ReactionDetails>()
                ApiResult.Success(updatedReaction)
            } else {
                val errorResponse = response.body<ErrorResponse>()
                ApiResult.Error(errorResponse.error)
            }
        } catch (e: Exception) {
            e.printStackTrace()
            ApiResult.Error(e.message ?: "Failed to update Reaction")
        }
    }
}
