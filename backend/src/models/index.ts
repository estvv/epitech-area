import { Sequelize } from 'sequelize';
import sequelize from '@/config/database.js';

import User from '@/models/user.js';
import Service from '@/models/service.js';
import Key from '@/models/key.js';
import Area from '@/models/area.js';
import Action from '@/models/action.js';
import ActionCatalog from '@/models/actionCatalog.js';
import Reaction from '@/models/reaction.js';
import ReactionCatalog from '@/models/reactionCatalog.js';
import Links from '@/models/links.js';

const models = {
    User: User.initModel(sequelize),
    Service: Service.initModel(sequelize),
    Key: Key.initModel(sequelize),
    Area: Area.initModel(sequelize),
    Action: Action.initModel(sequelize),
    ActionCatalog: ActionCatalog.initModel(sequelize),
    Reaction: Reaction.initModel(sequelize),
    ReactionCatalog: ReactionCatalog.initModel(sequelize),
    Links: Links.initModel(sequelize)
};

const setupAssociations = () => {
    // User <-> Key
    models.User.hasMany(models.Key, { foreignKey: 'user_id' });
    models.Key.belongsTo(models.User, { foreignKey: 'user_id' });

    // User <-> Area
    models.User.hasMany(models.Area, { foreignKey: 'user_id' });
    models.Area.belongsTo(models.User, { foreignKey: 'user_id' });

    // Service <-> Key
    models.Service.hasMany(models.Key, { foreignKey: 'service_code' });
    models.Key.belongsTo(models.Service, { foreignKey: 'service_code' });

    // Area <-> Action
    models.Area.hasMany(models.Action, { foreignKey: 'area_id' });
    models.Action.belongsTo(models.Area, { foreignKey: 'area_id' });

    // Area <-> Reaction
    models.Area.hasMany(models.Reaction, { foreignKey: 'area_id' });
    models.Reaction.belongsTo(models.Area, { foreignKey: 'area_id' });

    // Action <-> ActionCatalog (via action_code)
    models.Action.belongsTo(models.ActionCatalog, { foreignKey: 'action_code', targetKey: 'code' });
    models.ActionCatalog.hasMany(models.Action, { foreignKey: 'action_code', sourceKey: 'code' });

    // Reaction <-> ReactionCatalog (via reaction_code)
    models.Reaction.belongsTo(models.ReactionCatalog, { foreignKey: 'reaction_code', targetKey: 'code' });
    models.ReactionCatalog.hasMany(models.Reaction, { foreignKey: 'reaction_code', sourceKey: 'code' });

    // Service <-> ActionCatalog
    models.ActionCatalog.belongsTo(models.Service, { foreignKey: 'service_code', targetKey: 'code' });
    models.Service.hasMany(models.ActionCatalog, { foreignKey: 'service_code', sourceKey: 'code' });

    // Service <-> ReactionCatalog
    models.ReactionCatalog.belongsTo(models.Service, { foreignKey: 'service_code', targetKey: 'code' });
    models.Service.hasMany(models.ReactionCatalog, { foreignKey: 'service_code', sourceKey: 'code' });
};

// Set up associations after all models are initialized
setupAssociations();

export default {
    sequelize,
    Sequelize,
    ...models
};
