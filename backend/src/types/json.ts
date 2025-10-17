export type JsonPrimitive = string | number | boolean | null;
// eslint-disable-next-line no-use-before-define
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

export interface JsonObject {
    [key: string]: JsonValue;
}
// eslint-disable-next-line
export interface JsonArray extends Array<JsonValue> {}
