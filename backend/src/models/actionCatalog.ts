import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

// Types
import { ActionCatalogAttributes } from '@/types/action/actionCatalog.js';

export default class ActionCatalog
    extends Model<ActionCatalogAttributes, Optional<ActionCatalogAttributes, 'code'>>
    implements ActionCatalogAttributes
{
    declare code: string;

    declare service_code: string;

    declare description: string;

    declare payload_schema: object;

    declare result_schema: object;

    static initModel(sequelize: Sequelize) {
        return ActionCatalog.init(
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
                tableName: 'action_available',
                timestamps: false
            }
        );
    }
}
