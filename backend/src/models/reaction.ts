import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ReactionAttributes {
    id: number;
    area_id: number;
    reaction_code: string;
    payload: object;
}

interface ReactionCreationAttributes extends Optional<ReactionAttributes, 'id'> {}

export default class Reaction extends Model<ReactionAttributes, ReactionCreationAttributes> implements ReactionAttributes {
    declare id: number;
    declare area_id: number;
    declare reaction_code: string;
    declare payload: object;

    static initModel(sequelize: Sequelize) {
        return Reaction.init(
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
                reaction_code: {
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
                tableName: 'reaction',
                timestamps: true
            }
        );
    }
}
