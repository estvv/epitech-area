import { Response } from 'express';

export function handlingError(res: Response, message: string, status = 500) {
    console.error(message);
    return res.status(status).json({ error: message });
}

export default handlingError;
