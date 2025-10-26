import * as Handlebars from 'handlebars';
import { JsonValue, JsonObject } from '@/types/json.js';

const getValueFromPath = (obj: JsonObject, path: string): JsonValue | undefined => {
    const parts = String(path)
        .replace(/\[(\d+)\]/g, '.$1')
        .split('.');
    let current: unknown = obj;

    // eslint-disable-next-line no-restricted-syntax
    for (const part of parts) {
        if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
            current = (current as Record<string, unknown>)[part];
        } else {
            return undefined;
        }
    }
    return current as JsonValue;
};

Handlebars.registerHelper('get', function lambda(this: unknown, path: string, options: Handlebars.HelperOptions) {
    const root = (options?.data?.root as JsonObject) ?? {};
    const value = getValueFromPath(this as JsonObject, path);

    if (value !== undefined) {
        return value;
    }
    return getValueFromPath(root, path);
});

// {{each var}} -> {{#each var}}
const normalizeEach = (template: string): string =>
    template.replace(/\{\{\s*each\s+([^}]+?)\s*\}\}/g, (_, inner: string) => `{{#each ${inner.trim()}}}`);

// {variable.value} -> {{get "variable.value"}}
const normalizeVariable = (template: string): string => {
    const formattedTemplate = template.replace(/(?<!\{)\{([\w.[\]$-]+?)\}(?!\})/g, (_, path) => {
        const safe = String(path).replace(/"/g, '\\"');

        return `{{get "${safe}"}}`;
    });
    return formattedTemplate;
};

const normalize = (template: string): string => {
    let normalizedString = normalizeEach(template);

    normalizedString = normalizeVariable(normalizedString);
    return normalizedString;
};

export const replacePlaceholders = (result: JsonValue, payload: JsonObject): JsonValue => {
    if (typeof result !== 'string') {
        if (Array.isArray(result)) {
            return result.map(v => replacePlaceholders(v, payload));
        }
        if (result && typeof result === 'object') {
            const out: JsonObject = {};

            // eslint-disable-next-line no-restricted-syntax
            for (const k in result) {
                if (Object.prototype.hasOwnProperty.call(result, k)) {
                    out[k] = replacePlaceholders(result[k], payload);
                }
            }
            return out;
        }
        return result;
    }

    try {
        const normalized = normalize(result);
        const template = Handlebars.compile(normalized);

        return template(payload, { data: { root: payload } });
    } catch (err) {
        console.error('Handlebars compile error:', err);
        console.error('original template:', result);
        return result;
    }
};

export default replacePlaceholders;
