import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface KeyAttributes {
    id: number;
    user_id: number;
    service_id: number;
    api_key: string;
    expires_at: Date;
    refresh_key: string;
}

interface KeyCreationAttributes extends Optional<KeyAttributes, 'id'> {}

export default class Key extends Model<KeyAttributes, KeyCreationAttributes> implements KeyAttributes {
    public id!: number;
    public user_id!: number;
    public service_id!: number;
    public api_key!: string;
    public expires_at!: Date;
    public refresh_key!: string;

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
                service_id: {
                    type: DataTypes.INTEGER,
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
                    type: DataTypes.STRING,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'keys',
                timestamps: true
            }
        );
    }
}
