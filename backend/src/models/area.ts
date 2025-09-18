import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface AreaAttributes {
    id: number;
    user_id: number;
    name: string;
    is_enabled: boolean;
    last_executed?: string;
}

interface AreaCreationAttributes extends Optional<AreaAttributes, 'id'> {}

export default class Area extends Model<AreaAttributes, AreaCreationAttributes> implements AreaAttributes {
    public id!: number;
    public user_id!: number;
    public name!: string;
    public is_enabled!: boolean;
    public last_executed?: string;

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
                tableName: 'areas',
                timestamps: true
            }
        );
    }
}
