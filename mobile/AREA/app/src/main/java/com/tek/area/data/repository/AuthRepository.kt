package com.tek.area.data.repository

import com.tek.area.data.model.ForgotPasswordRequest
import com.tek.area.data.model.LoginRequest
import com.tek.area.data.model.RegisterRequest
import com.tek.area.data.model.UserData
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AuthApi
import com.tek.area.data.preferences.AuthPreferences

class AuthRepository(
    private val authApi: AuthApi,
    private val authPreferences: AuthPreferences
) {
    suspend fun validateServer(baseUrl: String): ApiResult<Unit> {
        return authApi.validateServer(baseUrl)
    }

    suspend fun login(
        baseUrl: String,
        request: LoginRequest,
        userData: UserData
    ): ApiResult<Unit> {
        return when (val result = authApi.login(baseUrl, request)) {
            is ApiResult.Success -> {
                authPreferences.setUserToken(result.data.token)
                authPreferences.setUserEmail(userData.email)
                authPreferences.setUserPassword(userData.password)
                authPreferences.setApiBaseUrl(baseUrl)
                authPreferences.setLoginType("password")
                ApiResult.Success(Unit)
            }

            is ApiResult.Error -> result
        }
    }

    suspend fun register(
        baseUrl: String,
        request: RegisterRequest
    ): ApiResult<String> {
        return when (val result = authApi.register(baseUrl, request)) {
            is ApiResult.Success -> {
                ApiResult.Success(result.data.message)
            }

            is ApiResult.Error -> result
        }
    }

    suspend fun refreshToken(serviceCode: String, currentToken: String): ApiResult<Unit> {
        val baseUrl =
            authPreferences.getApiBaseUrl() ?: return ApiResult.Error("API Base URL not found.")

        return when (val result = authApi.refreshToken(baseUrl, serviceCode, currentToken)) {
            is ApiResult.Success -> {
                authPreferences.setUserToken(result.data.token)
                ApiResult.Success(Unit)
            }

            is ApiResult.Error -> {
                authPreferences.clear()
                result
            }
        }
    }

    suspend fun forgotPassword(baseUrl: String, email: String): ApiResult<Unit> {
        return authApi.forgotPassword(baseUrl, ForgotPasswordRequest(email))
    }
}
