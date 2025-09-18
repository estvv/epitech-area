import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ReactionAttributes {
    id: number;
    type: string;
    input: object;
    service_id: number;
    area_id: number;
}

interface ReactionCreationAttributes extends Optional<ReactionAttributes, 'id'> {}

export default class Reaction extends Model<ReactionAttributes, ReactionCreationAttributes> implements ReactionAttributes {
    public id!: number;
    public type!: string;
    public input!: object;
    public service_id!: number;
    public area_id!: number;

    static initModel(sequelize: Sequelize) {
        return Reaction.init(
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
                input: {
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
                tableName: 'reactions',
                timestamps: true
            }
        );
    }
}
