import { DataTypes, Model, Sequelize, Optional } from 'sequelize';
import Key from './key.js';
import Service from './service.js';

interface UserAttributes {
    id: number;
    name: string;
    email: string;
    password?: string | null;
    googleId?: string | null;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'password' | 'googleId'> {}

export default class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    declare id: number;
    declare name: string;
    declare email: string;
    declare password?: string | null;
    declare googleId?: string | null;

    static initModel(sequelize: Sequelize) {
        return User.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                name: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                email: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    unique: true
                },
                password: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                googleId: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    unique: true
                }
            },
            {
                sequelize,
                tableName: 'user',
                timestamps: true
            }
        );
    }

    async getKey(serviceName: string): Promise<Key | null> {
        const service = await Service.findOne({ where: { name: serviceName } });
        if (!service) {
            throw new Error(`Service '${serviceName}' not found`);
        }

        const key = await Key.findOne({ where: { user_id: this.id, service_code: service.code } });
        return key;
    }

    async updateKeys(serviceName: string, keyData: { api_key: string; refresh_key: string; expires_in: number }) {
        const service = await Service.findOne({ where: { name: serviceName } });

        if (!service) {
            throw new Error(`Service '${serviceName}' not found`);
        }

        let key = await Key.findOne({ where: { user_id: this.id, service_code: service.code } });

        if (key) {
            Object.assign(key, keyData);
            await key.save();
            console.log(`Updated existing key for service ${service.name}`);
        } else {
            key = await Key.create({
                user_id: this.id,
                service_code: service.code,
                api_key: keyData.api_key,
                refresh_key: keyData.refresh_key,
                expires_at: new Date(Date.now() + keyData.expires_in * 1000)
            });
            console.log(`Created new key for service ${service.name}`);
        }
        return key;
    }
}
