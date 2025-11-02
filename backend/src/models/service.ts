import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { ServiceAttributes } from '@/types/services.js';

export default class Service extends Model<ServiceAttributes, Optional<ServiceAttributes, 'code'>> implements ServiceAttributes {
    declare code: string;

    declare global_service_code: string;

    declare name: string;

    declare auth: string;

    static initModel(sequelize: Sequelize) {
        return Service.init(
            {
                code: {
                    type: DataTypes.STRING,
                    primaryKey: true
                },
                global_service_code: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                name: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                auth: {
                    type: DataTypes.STRING,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'service',
                timestamps: false
            }
        );
    }
}
