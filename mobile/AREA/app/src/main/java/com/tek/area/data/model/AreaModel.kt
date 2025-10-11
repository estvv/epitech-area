package com.tek.area.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class AreaResponse(
    val id: Int,
    @SerialName("user_id")
    val userId: Int,
    val name: String,
    val description: String,
    @SerialName("is_enabled")
    val isEnabled: Boolean,
    @SerialName("last_executed")
    val lastExecuted: String?,
    val createdAt: String,
    val updatedAt: String
)
