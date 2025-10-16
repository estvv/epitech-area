type JsonObject = Record<string, any>;

const getValueFromPath = (obj: JsonObject, path: string): any => {
    const arrayMatch = path.match(/^(\w+)\[\*\](?:\.(.+))?$/);
    if (arrayMatch) {
        const arrayKey = arrayMatch[1];
        const subPath = arrayMatch[2];
        const arr = obj[arrayKey];
        if (!Array.isArray(arr)) return undefined;
        return arr.map(item => (subPath ? getValueFromPath(item, subPath) : item)).join('\n');
    }

    const parts = path.split('.');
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

export const replacePlaceholders = (result: any, payload: JsonObject): any => {
    if (typeof result !== 'string') {
        if (Array.isArray(result)) {
            return result.map(v => replacePlaceholders(v, payload));
        }
        if (typeof result === 'object' && result !== null) {
            const newObj: JsonObject = {};

            // eslint-disable-next-line no-restricted-syntax
            for (const key in result) {
                if (Object.prototype.hasOwnProperty.call(result, key)) {
                    newObj[key] = replacePlaceholders(result[key], payload);
                }
            }
            return newObj;
        }
        return result;
    }

    const lines = result.split('\n');

    const processedLines = lines.map(line => {
        const arrayTemplateMatch = line.match(/\{(\w+)\[\*\]/);

        if (!arrayTemplateMatch) {
            return line.replace(/\{([\w.]+)\}/g, (_, path) => {
                const value = getValueFromPath(payload, path);
                return value !== undefined ? String(value) : `{${path}}`;
            });
        }

        const arrayKey = arrayTemplateMatch[1];
        const arrayData = payload[arrayKey];

        if (!Array.isArray(arrayData)) {
            return line;
        }

        const subLines = arrayData.map(item =>
            line.replace(/\{(\w+)\[\*\]\.(\w+)\}/g, (_, key, property) =>
                key === arrayKey && item[property] !== undefined ? String(item[property]) : `{${key}[*].${property}}`
            )
        );

        return subLines.join('\n');
    });

    return processedLines.join('\n');
};

export default replacePlaceholders;
