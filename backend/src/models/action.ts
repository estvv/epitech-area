import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ActionAttributes {
    id: number;
    area_id: number;
    action_code: string;
    payload: object;
}

interface ActionCreationAttributes extends Optional<ActionAttributes, 'id'> {}

export default class Action extends Model<ActionAttributes, ActionCreationAttributes> implements ActionAttributes {
    declare id: number;
    declare area_id: number;
    declare action_code: string;
    declare payload: object;

    static initModel(sequelize: Sequelize) {
        return Action.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                area_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                action_code: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                payload: {
                    type: DataTypes.JSONB,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'action',
                timestamps: true
            }
        );
    }
}
