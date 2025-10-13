package com.tek.area.data.repository

import com.tek.area.data.model.LoginRequest
import com.tek.area.data.model.RegisterRequest
import com.tek.area.data.model.UserData
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AuthApi

class AuthRepository(
    private val authApi: AuthApi,
    private val authPreferences: AuthPreferences
) {
    suspend fun login(request: LoginRequest, userData: UserData): ApiResult<Unit> {
        return when (val result = authApi.login(request)) {
            is ApiResult.Success -> {
                authPreferences.setUserToken(result.data.token)
                authPreferences.setUserEmail(userData.email)
                authPreferences.setUserPassword(userData.password)
                ApiResult.Success(Unit)
            }

            is ApiResult.Error -> result
        }
    }

    suspend fun register(request: RegisterRequest, userData: UserData): ApiResult<Unit> {
        return when (val result = authApi.register(request)) {
            is ApiResult.Success -> {
                authPreferences.setUserToken(result.data.token)
                authPreferences.setUserEmail(userData.email)
                authPreferences.setUserPassword(userData.password)
                ApiResult.Success(Unit)
            }

            is ApiResult.Error -> result
        }
    }
}
