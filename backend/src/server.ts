import fs from 'fs';
import https from 'https';
import http from 'http';
import app from './app.js';
import setupSwagger from './swagger.js';
import models from './models/index.js';

const PORT = process.env.BACKEND_PORT || process.env.PORT || 8080;

setupSwagger(app);

const startServer = async () => {
    try {
        await models.sequelize.sync({ alter: true });
        console.log('Database connection successful');

        if (process.env.NODE_ENV === 'development') {
            const certs = {
                key: fs.readFileSync('./certs/localhost-key.pem'),
                cert: fs.readFileSync('./certs/localhost.pem')
            };
            https.createServer(certs, app).listen(PORT, () => {
                console.log(`HTTPS server running on https://localhost:${PORT}`);
                console.log(`Swagger docs available at https://localhost:${PORT}/api/docs`);
            });
        } else {
            // j utilise HTTP en dev pour éviter les problèmes de certificats
            http.createServer(app).listen(PORT, () => {
                console.log(`HTTP server running on http://localhost:${PORT}`);
                console.log(`Swagger docs available at http://localhost:${PORT}/api/docs`);
            });
        }
    } catch (error) {
        console.error('Error while trying to start the server:', error);
    }
};

await startServer();
