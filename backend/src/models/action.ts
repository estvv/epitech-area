import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ActionAttributes {
    id: number;
    type: string;
    output: object;
    service_id: number;
    area_id: number;
}

interface ActionCreationAttributes extends Optional<ActionAttributes, 'id'> {}

export default class Action extends Model<ActionAttributes, ActionCreationAttributes> implements ActionAttributes {
    public id!: number;
    public type!: string;
    public output!: object;
    public service_id!: number;
    public area_id!: number;

    static initModel(sequelize: Sequelize) {
        return Action.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                type: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                output: {
                    type: DataTypes.JSONB,
                    allowNull: false
                },
                service_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                area_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'actions',
                timestamps: true
            }
        );
    }
}
