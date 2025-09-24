import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface AreaAttributes {
    id: number;
    user_id: number;
    name: string;
    description: string;
    is_enabled: boolean;
    last_executed?: string;
}

interface AreaCreationAttributes extends Optional<AreaAttributes, 'id'> {}

export default class Area extends Model<AreaAttributes, AreaCreationAttributes> implements AreaAttributes {
    declare id: number;
    declare user_id: number;
    declare name: string;
    declare description: string;
    declare is_enabled: boolean;
    declare last_executed?: string;

    static initModel(sequelize: Sequelize) {
        return Area.init(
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
                name: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                description: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                is_enabled: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: true
                },
                last_executed: {
                    type: DataTypes.STRING,
                    allowNull: true
                }
            },

            {
                sequelize,
                tableName: 'area',
                timestamps: true
            }
        );
    }
}
