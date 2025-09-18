import app from './app.js';
import { setupSwagger } from './swagger.js';
import dotenv from 'dotenv';
import models from './models/index.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

setupSwagger(app);

const startServer = async () => {
    try {
        await models.sequelize.sync({ alter: true });
        console.log('Database connection successful');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`Swagger docs available at http://localhost:${PORT}/api/docs`);
        });
    } catch (error) {
        console.error('Error while trying to start the server:', error);
    }
};

await startServer();
