import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const getHealth = (_req: Request, res: Response) => res.json({ status: 'ok' });

export const getReady = (_req: Request, res: Response) => res.json({ ready: true });

export const getTime = (_req: Request, res: Response) => res.json({ time: new Date().toISOString() });

export const getVersion = (_req: Request, res: Response) => {
    const version = process.env.APP_VERSION;

    return res.json({ version });
};

export const getAbout = (req: Request, res: Response) => {
    let { ip } = req;

    if (ip && ip.startsWith('::ffff:')) {
        ip = ip.replace('::ffff:', '');
    }

    const filename = fileURLToPath(import.meta.url);
    const dirname = path.dirname(filename);

    const filePath = path.join(dirname, '../../data/about.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const aboutData = JSON.parse(fileContent);

    aboutData.client = { host: ip };
    aboutData.server.current_time = Math.floor(Date.now() / 1000);

    return res.json(aboutData);
};
