package com.tek.area.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject

@Serializable
data class Area(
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

@Serializable
data class Service(
    val code: String,
    val name: String
)

@Serializable
data class ActionReaction(
    val id: Int,
    val code: String,
    val name: String,
    val description: String,
    @SerialName("service_id")
    val serviceId: String,
    val service: Service,
    val icon: String? = null,
    @SerialName("payload_schema")
    val payloadSchema: JsonObject? = null,
    @SerialName("result_schema")
    val outputSchema: JsonObject? = null
)
