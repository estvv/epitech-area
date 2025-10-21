import { readFileSync } from 'node:fs';
import { Sequelize } from 'sequelize';
import Service from '../src/models/service';
import ActionCatalog from '../src/models/actionCatalog';
import ReactionCatalog from '../src/models/reactionCatalog';
import User from '../src/models/user';
import Area from '../src/models/area';
import Action from '../src/models/action';
import Reaction from '../src/models/reaction';
import Key from '../src/models/key';
import Links from '../src/models/links';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import bcrypt from 'bcrypt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, './../../.env') });

// prod
// const pwd = "";
// `postgres://dev:${pwd}@${process.env.DB_HOST}:5454/dev_db`

// local
// `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@localhost:${process.env.DB_PORT}/${process.env.DB_NAME}`

const sequelize = new Sequelize(
    `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@localhost:${process.env.DB_PORT}/${process.env.DB_NAME}`,
    {
        logging: false //console.log
    }
);

Service.initModel(sequelize);
ActionCatalog.initModel(sequelize);
ReactionCatalog.initModel(sequelize);
User.initModel(sequelize);
Area.initModel(sequelize);
Action.initModel(sequelize);
Reaction.initModel(sequelize);
Key.initModel(sequelize);
Links.initModel(sequelize);

type JsonAny = Record<string, unknown>;

type Fixtures = {
    service: Array<{ code: string; name: string }>;
    action_catalog: Array<{ code: string; service_code: string; description: string; payload_schema: JsonAny; result_schema: JsonAny }>;
    reaction_catalog: Array<{ code: string; service_code: string; description: string; payload_schema: JsonAny; result_schema: JsonAny }>;
    user: Array<{ id: number; name: string; email: string; role: string; password: string; google_id: string }>;
    area: Array<{ id: number; user_id: number; name: string; is_enabled: boolean; description: string }>;
    action: Array<{ id: number; action_code: string; area_id: number; payload?: JsonAny }>;
    reaction: Array<{ id: number; reaction_code: string; area_id: number; payload?: JsonAny }>;
    key: Array<{ id: number; user_id: number; service_code: string; api_key: string; expires_at: Date; refresh_key: string }>;
    links: Array<{
        id: number;
        area_id: number;
        actions: Array<{ from_action_id: Array<number> | null; to_action_ids: Array<number> | null; to_reaction_ids: Array<number> | null }>;
        reactions: Array<{ from_reaction_id: Array<number> | null; to_action_ids: Array<number> | null; to_reaction_ids: Array<number> | null }>;
    }>;
};

async function loadLinks(rows: NonNullable<Fixtures['links']>) {
    for (const row of rows) {
        await Links.upsert({
            area_id: row.area_id,
            actions: row.actions,
            reactions: row.reactions
        });
    }
    console.log('Links loaded.');
}

async function loadKeys(rows: NonNullable<Fixtures['key']>) {
    for (const row of rows) {
        await Key.upsert({
            user_id: row.user_id,
            service_code: row.service_code,
            api_key: row.api_key,
            expires_at: row.expires_at,
            refresh_key: row.refresh_key
        });
    }
    console.log('Keys loaded.');
}

async function loadServices(rows: NonNullable<Fixtures['service']>) {
    for (const row of rows) {
        await Service.upsert({
            code: row.code,
            name: row.name
        });
    }
    console.log('Services loaded.');
}

async function loadActionCatalog(rows: NonNullable<Fixtures['action_catalog']>) {
    for (const r of rows) {
        await ActionCatalog.upsert({
            code: r.code,
            service_code: r.service_code,
            description: r.description,
            payload_schema: r.payload_schema,
            result_schema: r.result_schema
        });
    }
    console.log('Action Catalog loaded.');
}

async function loadReactionCatalog(rows: NonNullable<Fixtures['action_catalog']>) {
    for (const r of rows) {
        await ReactionCatalog.upsert({
            code: r.code,
            service_code: r.service_code,
            description: r.description,
            payload_schema: r.payload_schema,
            result_schema: r.result_schema
        });
    }
    console.log('Reaction Catalog loaded.');
}

async function loadUsers(rows: NonNullable<Fixtures['user']>) {
    for (const u of rows) {
        let hashedPassword = '';

        if (u.password != '') {
            hashedPassword = await bcrypt.hash(u.password, 10);
        }

        await User.upsert({
            name: u.name,
            email: u.email,
            role: u.role,
            password: hashedPassword,
            google_id: u.google_id
        });
    }
    console.log('Users loaded.');
}

async function loadAreas(rows: NonNullable<Fixtures['area']>) {
    for (const a of rows) {
        await Area.upsert({
            user_id: a.user_id,
            name: a.name,
            description: a.description,
            is_enabled: a.is_enabled
        });
    }
    console.log('Areas loaded.');
}

async function loadActions(rows: NonNullable<Fixtures['action']>) {
    await Promise.all(
        rows.map(a =>
            Action.upsert({
                area_id: a.area_id,
                action_code: a.action_code,
                payload: a.payload ?? {}
            })
        )
    );
    console.log('Actions loaded.');
}

async function loadReactions(rows: NonNullable<Fixtures['reaction']>) {
    await Promise.all(
        rows.map(r =>
            Reaction.upsert({
                area_id: r.area_id,
                reaction_code: r.reaction_code,
                payload: r.payload ?? {}
            })
        )
    );
    console.log('Reactions loaded.');
}

const loaders: { [K in keyof Fixtures]: (rows: Fixtures[K]) => Promise<void> } = {
    service: loadServices,
    action_catalog: loadActionCatalog,
    reaction_catalog: loadReactionCatalog,
    user: loadUsers,
    area: loadAreas,
    action: loadActions,
    reaction: loadReactions,
    key: loadKeys,
    links: loadLinks
};

async function main() {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    const data = JSON.parse(readFileSync(`../fixtures/${process.env.FIXTURES_FILENAME}`, 'utf8')) as Fixtures;

    console.log('Fixtures loading...');

    for (const section of [
        'service',
        'action_catalog',
        'reaction_catalog',
        'user',
        'area',
        'action',
        'reaction',
        'key',
        'links'
    ] as (keyof Fixtures)[]) {
        const rows = data[section];

        if (rows && rows.length > 0) {
            await (loaders[section] as (rows: NonNullable<Fixtures[keyof Fixtures]>) => Promise<void>)(rows);
        }
    }

    console.log('...Fixtures loaded.');
    console.log('Loaded fixture keys:', Object.keys(data));
    console.log('Area rows:', data.area);
}

main()
    .catch(console.error)
    .finally(() => sequelize.close());
