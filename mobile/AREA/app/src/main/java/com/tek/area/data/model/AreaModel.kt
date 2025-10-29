package com.tek.area.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

@Serializable
data class CreateAreaRequest(
    val name: String,
    val description: String,
    @SerialName("is_enabled")
    val isEnabled: Boolean
)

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
    val updatedAt: String,
    val actions: List<ActionDetails> = emptyList(),
    val reactions: List<ReactionDetails> = emptyList()
)

@Serializable
data class AreaDetailsResponse(
    val area: Area,
    val actions: List<ActionDetails>,
    val reactions: List<ReactionDetails>
)

@Serializable
data class Property(
    val type: String,
    val unit: String? = null,
    val values: List<String>? = null,
    val default: String? = null
)

@Serializable
data class Schema(
    val example: Map<String, JsonElement>,
    val required: List<String>,
    val properties: Map<String, Property>
)

@Serializable
data class Action(
    val code: String,
    @SerialName("service_code")
    val serviceCode: String,
    val description: String,
    @SerialName("payload_schema")
    val payloadSchema: Schema,
    @SerialName("result_schema")
    val resultSchema: Schema
)

@Serializable
data class Reaction(
    val code: String,
    @SerialName("service_code")
    val serviceCode: String,
    val description: String,
    @SerialName("payload_schema")
    val payloadSchema: Schema,
    @SerialName("result_schema")
    val resultSchema: Schema
)

@Serializable
data class ServiceActions(
    val service: String,
    val actions: List<Action>
)

@Serializable
data class ServiceReactions(
    val service: String,
    val reactions: List<Reaction>
)

@Serializable
data class CreateActionRequest(
    @SerialName("action_code")
    val actionCode: String,
    val payload: Map<String, JsonElement>
)

@Serializable
data class CreateReactionRequest(
    @SerialName("reaction_code")
    val reactionCode: String,
    val payload: Map<String, JsonElement>
)

@Serializable
data class ActionDetails(
    val id: Int,
    @SerialName("area_id")
    val areaId: Int,
    @SerialName("action_code")
    val actionCode: String,
    val payload: Map<String, JsonElement>,
    val createdAt: String,
    val updatedAt: String
)

@Serializable
data class ReactionDetails(
    val id: Int,
    @SerialName("area_id")
    val areaId: Int,
    @SerialName("reaction_code")
    val reactionCode: String,
    val payload: Map<String, JsonElement>,
    val createdAt: String,
    val updatedAt: String
)

@Serializable
data class UpdateAreaRequest(
    val name: String? = null,
    val description: String? = null,
    @SerialName("is_enabled")
    val isEnabled: Boolean? = null
)

@Serializable
data class UpdateActionRequest(
    val payload: Map<String, JsonElement>
)

@Serializable
data class UpdateReactionRequest(
    val payload: Map<String, JsonElement>
)
