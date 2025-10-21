import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { LinksAttributes } from '@/types/links.js';

export default class Links extends Model<LinksAttributes, Optional<LinksAttributes, 'id'>> implements LinksAttributes {
    declare id: number;

    declare area_id: number;

    declare actions: Array<{
        from_action_id: number | null;
        to_action_ids: Array<number> | undefined;
        to_reaction_ids: Array<number> | undefined;
    }>;

    declare reactions: Array<{
        from_reaction_id: number;
        to_action_ids: Array<number> | undefined;
        to_reaction_ids: Array<number> | undefined;
    }>;

    static initModel(sequelize: Sequelize) {
        return Links.init(
            {
                id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true
                },
                area_id: {
                    type: DataTypes.INTEGER
                },
                actions: {
                    type: DataTypes.ARRAY(DataTypes.JSON),
                    allowNull: false
                },
                reactions: {
                    type: DataTypes.ARRAY(DataTypes.JSON),
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'links'
            }
        );
    }
}
