import dotenv from 'dotenv';

// Models
import models from './models/index.js';

dotenv.config();

async function main() {
    try {
        console.log('Testing database connection...');
        await models.sequelize.authenticate();
        console.log('Database connection established successfully.');

        console.log('Synchronizing database with Sequelize models...');
        await models.sequelize.sync({ alter: true });
        console.log('Database synchronized successfully!');

        await models.sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('Failed to sync database:', error);
        console.error('Error details:', error);
        process.exit(1);
    }
}

main();
