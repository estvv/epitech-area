import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ServiceAttributes {
    id: number;
    name: string;
}

interface ServiceCreationAttributes extends Optional<ServiceAttributes, 'id'> {}

export default class Service extends Model<ServiceAttributes, ServiceCreationAttributes> implements ServiceAttributes {
    public id!: number;
    public name!: string;

    static initModel(sequelize: Sequelize) {
        return Service.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                name: {
                    type: DataTypes.STRING,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'services',
                timestamps: true
            }
        );
    }
}
