import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DB_URL as string, {
    define: {
        timestamps: false
    },
    logging: false
});

export default sequelize;
