import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { KeyAttributes } from '@/types/key.js';

export default class Key extends Model<KeyAttributes, Optional<KeyAttributes, 'id'>> implements KeyAttributes {
    declare id: number;

    declare user_id: number;

    declare service_code: string;

    declare api_key: string;

    declare expires_at: Date;

    declare refresh_key: string;

    static initModel(sequelize: Sequelize) {
        return Key.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                user_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                service_code: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                api_key: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                expires_at: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
                refresh_key: {
                    type: DataTypes.STRING
                }
            },
            {
                sequelize,
                tableName: 'key',
                timestamps: true
            }
        );
    }
}
