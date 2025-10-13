import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ServiceAttributes {
    code: string;
    name: string;
}

export default class Service extends Model<ServiceAttributes, Optional<ServiceAttributes, 'code'>> implements ServiceAttributes {
    declare code: string;

    declare name: string;

    static initModel(sequelize: Sequelize) {
        return Service.init(
            {
                code: {
                    type: DataTypes.STRING,
                    primaryKey: true
                },
                name: {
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
