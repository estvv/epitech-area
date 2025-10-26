import fs from 'fs';
import https from 'https';
import http from 'http';
import next from 'next';
import { parse } from 'url';
import path from 'path';

const dev = process.env.NEXT_PUBLIC_NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const keyPath = path.join(process.cwd(), 'src', 'certs', 'localhost-key.pem');
const certPath = path.join(process.cwd(), 'src', 'certs', 'localhost.pem');

const httpsOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
};

app.prepare().then(() => {
    const port = process.env.FRONTEND_PORT || process.env.PORT || process.env.NEXT_PUBLIC_PORT || 8081;

    if (process.env.USE_HTTPS === 'true' && process.env.NEXT_PUBLIC_NODE_ENV === 'development') {
        https.createServer(httpsOptions, (req, res) => {
            const parsedUrl = parse(req.url!, true);
            handle(req, res, parsedUrl);
        }).listen(port, () => {
            console.log(`Frontend HTTPS running on https://localhost:${port}`);
        });
    } else {
        http.createServer((req, res) => {
            const parsedUrl = parse(req.url!, true);
            handle(req, res, parsedUrl);
        }).listen(port, () => {
            console.log(`Frontend HTTP running on http://localhost:${port}`);
        });
    }
});
