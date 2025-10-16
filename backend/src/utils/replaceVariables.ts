import Handlebars from 'handlebars';

type JsonObject = Record<string, any>;

const getValueFromPath = (obj: JsonObject, path: string): any => {
    const parts = String(path)
        .replace(/\[(\d+)\]/g, '.$1')
        .split('.');
    let current: any = obj;

    // eslint-disable-next-line no-restricted-syntax
    for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
            current = current[part];
        } else {
            return undefined;
        }
    }
    return current;
};

Handlebars.registerHelper('get', function lambda(this: unknown, path: string, options: Handlebars.HelperOptions) {
    const root = options?.data?.root ?? {};
    const value = getValueFromPath(this as Record<string, any>, path);

    if (value !== undefined) {
        return value;
    }
    return getValueFromPath(root, path);
});

const normalizeEach = (template: string): string => {
    // {{each var}} -> {{#each var}}
    return template.replace(/\{\{\s*each\s+([^}]+?)\s*\}\}/g, (_, inner: string) => `{{#each ${inner.trim()}}}`);;
};

const normalizeVariable = (template: string): string => {
    // {variable.value} -> {{get "variable.value"}}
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

export const replacePlaceholders = (result: any, payload: JsonObject): any => {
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
