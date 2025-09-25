import { DataTypes, Model, Sequelize, Optional } from 'sequelize';

interface ActionCatalogAttributes {
    code: string;
    service_code: string;
    description: string;
    payload_schema: object;
    output_schema: object;
}

interface ActionCatalogCreationAttributes extends Optional<ActionCatalogAttributes, 'code'> {}

export default class ActionCatalog extends Model<ActionCatalogAttributes, ActionCatalogCreationAttributes> implements ActionCatalogAttributes {
    declare code: string;
    declare service_code: string;
    declare description: string;
    declare payload_schema: object;
    declare output_schema: object;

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
                output_schema: {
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
