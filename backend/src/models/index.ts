import { Sequelize } from 'sequelize';
import sequelize from '../config/database.js';
import User from './user.js';
import Service from './service.js';
import Key from './key.js';
import Area from './area.js';
import Action from './action.js';
import Reaction from './reaction.js';

const models = {
    User: User.initModel(sequelize),
    Service: Service.initModel(sequelize),
    Key: Key.initModel(sequelize),
    Area: Area.initModel(sequelize),
    Action: Action.initModel(sequelize),
    Reaction: Reaction.initModel(sequelize)
};

const setupAssociations = () => {
    // a user has many keys
    models.User.hasMany(models.Key, { foreignKey: 'user_id' });
    models.Key.belongsTo(models.User, { foreignKey: 'user_id' });

    // a service has many keys
    models.Service.hasMany(models.Key, { foreignKey: 'service_id' });
    models.Key.belongsTo(models.Service, { foreignKey: 'service_id' });

    // a user has many areas
    models.User.hasMany(models.Area, { foreignKey: 'user_id' });
    models.Area.belongsTo(models.User, { foreignKey: 'user_id' });

    // an area has many actions and reactions
    models.Area.hasMany(models.Action, { foreignKey: 'area_id' });
    models.Action.belongsTo(models.Area, { foreignKey: 'area_id' });

    models.Area.hasMany(models.Reaction, { foreignKey: 'area_id' });
    models.Reaction.belongsTo(models.Area, { foreignKey: 'area_id' });

    // a service has many actions and reactions
    models.Service.hasMany(models.Action, { foreignKey: 'service_id' });
    models.Action.belongsTo(models.Service, { foreignKey: 'service_id' });

    models.Service.hasMany(models.Reaction, { foreignKey: 'service_id' });
    models.Reaction.belongsTo(models.Service, { foreignKey: 'service_id' });
};

// Set up associations after all models are initialized
setupAssociations();

export default {
    sequelize,
    Sequelize,
    ...models
};
