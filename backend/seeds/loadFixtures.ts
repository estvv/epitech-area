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
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import bcrypt from 'bcrypt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, './../../.env') });

const sequelize = new Sequelize(`postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@localhost:5432/${process.env.DB_NAME}`, {
    logging: false
});

Service.initModel(sequelize);
ActionCatalog.initModel(sequelize);
ReactionCatalog.initModel(sequelize);
User.initModel(sequelize);
Area.initModel(sequelize);
Action.initModel(sequelize);
Reaction.initModel(sequelize);
Key.initModel(sequelize);

type JsonAny = Record<string, unknown>;

type Fixtures = {
    service: Array<{ code: string; name: string }>;
    action_catalog: Array<{ code: string; service_code: string; description: string; payload_schema: JsonAny; output_schema: JsonAny }>;
    reaction_catalog: Array<{ code: string; service_code: string; description: string; payload_schema: JsonAny; output_schema: JsonAny }>;
    user: Array<{ id: number; name: string; email: string; password: string; google_id: string }>;
    area: Array<{ id: number; user_id: number; name: string; is_enabled: boolean; description: string }>;
    action: Array<{ id: number; action_code: string; area_id: number; payload?: JsonAny }>;
    reaction: Array<{ id: number; reaction_code: string; area_id: number; payload?: JsonAny }>;
    key: Array<{ id: number; user_id: number; service_code: string; api_key: string; expires_at: Date; refresh_key: string }>;
};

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
            output_schema: r.output_schema
        } as any);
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
            output_schema: r.output_schema
        } as any);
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
            password: hashedPassword,
            google_id: u.google_id
        });
    }
    console.log('Users loaded.');
}

async function loadAreas(rows: NonNullable<Fixtures['area']>) {
    for (const a of rows) {
        await Area.upsert({
            id: a.id,
            user_id: a.user_id,
            name: a.name,
            description: a.description,
            is_enabled: a.is_enabled
        } as any);
    }
    console.log('Areas loaded.');
}

async function loadActions(rows: NonNullable<Fixtures['action']>) {
    await Promise.all(
        rows.map(a =>
            Action.upsert({
                id: a.id,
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
                id: r.id,
                area_id: r.area_id,
                reaction_code: r.reaction_code,
                payload: r.payload ?? {}
            })
        )
    );
    console.log('Reactions loaded.');
}

const loaders: Record<string, (rows: any[]) => Promise<void>> = {
    service: loadServices,
    action_catalog: loadActionCatalog,
    reaction_catalog: loadReactionCatalog,
    user: loadUsers,
    area: loadAreas,
    action: loadActions,
    reaction: loadReactions,
    key: loadKeys
};

/**
 * Réinitialise les séquences PostgreSQL après le chargement des fixtures
 * Cela évite l'erreur "duplicate key value violates unique constraint"
 */
async function resetSequences() {
    console.log('Resetting PostgreSQL sequences...');

    const tables = ['area', 'action', 'reaction', 'user', 'service', 'action_catalog', 'reaction_catalog'];

    for (const table of tables) {
        try {
            const tableName = table === 'user' ? '"user"' : table;
            await sequelize.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 1)) FROM ${tableName};`);
            console.log(`  ✓ Sequence reset for table: ${table}`);
        } catch (error) {
            console.error(`  ✗ Error resetting sequence for table ${table}:`, error);
        }
    }

    console.log('Sequences reset completed.');
}

async function main() {
    await sequelize.authenticate();
    const data = JSON.parse(readFileSync(`../fixtures/${process.env.FIXTURES_FILENAME}`, 'utf8')) as Fixtures;

    console.log('Fixtures loading...');

    for (const section of ['service', 'action_catalog', 'reaction_catalog', 'user', 'area', 'action', 'reaction', 'key']) {
        const rows = data[section];

        if (rows && Array.isArray(rows) && rows.length) {
            const fn = loaders[section as string];

            if (fn) {
                await fn(rows as any[]);
            }
        }
    }

    console.log('...Fixtures loaded.');

    // Réinitialiser les séquences pour éviter les problèmes d'auto-increment
    await resetSequences();
}

main()
    .catch(console.error)
    .finally(() => sequelize.close());
