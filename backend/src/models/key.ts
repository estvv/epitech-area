import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface KeyAttributes {
    id: number;
    user_id: number;
    service_code: string;
    api_key: string;
    refresh_key: string;
    expires_at: Date;
    status: boolean;
}

interface KeyCreationAttributes extends Optional<KeyAttributes, 'id'> {}

export default class Key extends Model<KeyAttributes, KeyCreationAttributes> implements KeyAttributes {
    declare id: number;
    declare user_id: number;
    declare service_code: string;
    declare api_key: string;
    declare expires_at: Date;
    declare refresh_key: string;
    declare status: boolean;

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
                refresh_key: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                expires_at: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
                status: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false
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
