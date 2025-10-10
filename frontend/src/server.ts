import fs from 'fs';
import https from 'https';
import next from 'next';
import { parse } from 'url';

const dev = process.env.NEXT_PUBLIC_NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const httpsOptions = {
    key: fs.readFileSync('./certs/localhost-key.pem'),
    cert: fs.readFileSync('./certs/localhost.pem'),
};

app.prepare().then(() => {
    https.createServer(httpsOptions, (req, res) => {
        const parsedUrl = parse(req.url!, true);
        handle(req, res, parsedUrl);
    }).listen(process.env.NEXT_PUBLIC_FRONTEND_PORT, () => {
        console.log(`Frontend HTTPS running on https://localhost:${process.env.NEXT_PUBLIC_FRONTEND_PORT}`);
    });
});
