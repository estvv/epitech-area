type JsonObject = Record<string, any>;

export const replacePlaceholders = (result: JsonObject, payload: JsonObject): JsonObject => {
    const new_result: JsonObject = {};

    // eslint-disable-next-line no-restricted-syntax
    for (const key in result) {
        if (!Object.prototype.hasOwnProperty.call(result, key)) {
            continue;
        }

        const val = result[key];

        if (typeof val === 'string') {
            new_result[key] = val.replace(/\{(\w+)\}/g, (_, k) => (payload[k] !== undefined ? String(payload[k]) : `{${k}}`));
        } else {
            new_result[key] = val;
        }
    }
    return new_result;
};

export default replacePlaceholders;
