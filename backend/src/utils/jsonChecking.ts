// Types
import { JsonValue, JsonObject } from '@/types/json.js';

export function isJsonValue(val: unknown): val is JsonValue {
    return (
        val === null ||
        typeof val === 'string' ||
        typeof val === 'number' ||
        typeof val === 'boolean' ||
        (Array.isArray(val) && val.every(isJsonValue)) ||
        (typeof val === 'object' && val !== null)
    );
}

export function ensureJsonObject(value: unknown): JsonObject {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
        return value as JsonObject;
    }
    return {};
}
