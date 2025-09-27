import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ReactionCatalogAttributes {
    code: string;
    service_code: string;
    description: string;
    payload_schema: object;
    output_schema: object;
}

interface ReactionCatalogCreationAttributes extends Optional<ReactionCatalogAttributes, 'code'> {}

export default class ReactionCatalog
    extends Model<ReactionCatalogAttributes, ReactionCatalogCreationAttributes>
    implements ReactionCatalogAttributes
{
    declare code: string;
    declare service_code: string;
    declare description: string;
    declare payload_schema: object;
    declare output_schema: object;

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
                output_schema: {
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
