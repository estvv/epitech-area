package com.tek.area.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class LoginRequest(val email: String, val password: String)

@Serializable
data class RegisterRequest(val name: String, val email: String, val password: String)

@Serializable
data class UserData(
    val email: String,
    val password: String
)

@Serializable
data class User(
    val id: Int,
    val name: String,
    val email: String
)

@Serializable
data class LoginResponse(
    val message: String,
    val user_id: Int,
    val token: String
)

@Serializable
data class RegisterResponse(
    val user_id: Int,
    val message: String
)


@Serializable
data class ErrorResponse(
    val error: String
)

@Serializable
data class UpdateUserResponse(
    val message: String,
    val user: User
)

@Serializable
data class UserServiceStatus(
    @SerialName("global_service_code")
    val globalServiceCode: String,
    val code: String,
    val name: String,
    @SerialName("auth")
    val authType: String,
    val connected: Boolean
)

@Serializable
data class SaveApiKeyRequest(
    val api_key: String
)

@Serializable
data class RefreshTokenResponse(
    val token: String
)

@Serializable
data class ForgotPasswordRequest(
    val email: String
)
