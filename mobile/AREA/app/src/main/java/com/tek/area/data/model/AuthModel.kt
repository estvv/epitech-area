package com.tek.area.data.model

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
data class AuthResponse(
    val message: String,
    val user_id: Int,
    val token: String
)

@Serializable
data class ErrorResponse(
    val error: String
)
