import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { ReactionCatalogAttributes } from '@/types/reaction/reactionCatalog.js';

export default class ReactionCatalog
    extends Model<ReactionCatalogAttributes, Optional<ReactionCatalogAttributes, 'code'>>
    implements ReactionCatalogAttributes
{
    declare code: string;

    declare service_code: string;

    declare description: string;

    declare payload_schema: object;

    declare result_schema: object;

    static initModel(sequelize: Sequelize) {
        return ReactionCatalog.init(
            {
                code: {
                    type: DataTypes.STRING,
                    primaryKey: true
                },
                service_code: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                description: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                payload_schema: {
                    type: DataTypes.JSONB,
                    allowNull: false
                },
                result_schema: {
                    type: DataTypes.JSONB,
                    allowNull: false
                }
            },
            {
                sequelize,
                tableName: 'reaction_available',
                timestamps: false
            }
        );
    }
}
