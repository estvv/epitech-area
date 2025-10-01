import dotenv from 'dotenv';
import fs from 'fs';
import https from 'https';
import app from './app.js';
import setupSwagger from './swagger.js';
import models from './models/index.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const certs = {
    key: fs.readFileSync('./certs/localhost-key.pem'),
    cert: fs.readFileSync('./certs/localhost.pem')
};

setupSwagger(app);

const startServer = async () => {
    try {
        await models.sequelize.sync({ alter: true });
        console.log('Database connection successful');

        https.createServer(certs, app).listen(PORT, () => {
            console.log(`Server running on https://localhost:${PORT}`);
            console.log(`Swagger docs available at https://localhost:${PORT}/api/docs`);
        });
    } catch (error) {
        console.error('Error while trying to start the server:', error);
    }
};

await startServer();
