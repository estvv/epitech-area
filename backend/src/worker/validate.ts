import { Ajv } from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });

export function validatePayload(schema: any, data: any) {
    if (!schema) return { ok: true };

    const validate = ajv.compile(schema);
    const ok = validate(data);

    return { ok: !!ok, errors: validate.errors };
}

export default validatePayload;
