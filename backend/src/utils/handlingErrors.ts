function handlingError(res: any, error: any, message: string, status = 500) {
    console.error(message, error);
    return res.status(status).json({ error: message });
}

export default handlingError;
