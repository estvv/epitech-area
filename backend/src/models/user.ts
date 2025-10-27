import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { UserAttributes } from '@/types/user.js';

// Models
import Key from '@/models/key.js';
import Service from '@/models/service.js';

export default class User extends Model<UserAttributes, Optional<UserAttributes, 'id'>> implements UserAttributes {
    declare id: number;

    declare name: string;

    declare email: string;

    declare role: string;

    declare password?: string | null;

    declare google_id?: string | null;

    declare github_id?: string | null;

    declare is_email_confirmed?: boolean;

    declare email_confirmation_token?: string | null;

    declare email_confirmation_token_expiry?: Date | null;

    declare resetPasswordToken?: string | null;

    declare resetPasswordTokenExpiry?: Date | null;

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
                    unique: true,
                    validate: {
                        isEmail: true
                    }
                },
                role: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                password: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                google_id: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    unique: true
                },
                github_id: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    unique: true
                },
                is_email_confirmed: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false
                },
                email_confirmation_token: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                email_confirmation_token_expiry: {
                    type: DataTypes.DATE,
                    allowNull: true
                },
                resetPasswordToken: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                resetPasswordTokenExpiry: {
                    type: DataTypes.DATE,
                    allowNull: true
                }
            },
            {
                sequelize,
                tableName: 'user',
                timestamps: true
            }
        );
    }

    async getKey(serviceCode: string): Promise<Key | null> {
        const service = await Service.findOne({ where: { code: serviceCode } });
        if (!service) {
            throw new Error(`Service '${serviceCode}' not found`);
        }

        const key = await Key.findOne({ where: { user_id: this.id, service_code: service.code } });
        return key;
    }

    async updateKeys(serviceCode: string, keyData: { api_key: string; refresh_key: string; expires_in: number }) {
        const service = await Service.findOne({ where: { code: serviceCode } });

        if (!service) {
            throw new Error(`Service '${serviceCode}' not found`);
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
