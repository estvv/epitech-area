/* eslint-disable no-console */

import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import models from '../src/models/index.js';
import { UserAttributes } from '../src/types/user.js';

const filename = fileURLToPath(import.meta.url);
const dir = dirname(filename);

dotenv.config({ path: resolve(dir, '../../.env') });

const listUsers = async () => {
    try {
        await models.sequelize.authenticate();
        console.log('Database connected');

        const users = await models.User.findAll({
            attributes: ['id', 'name', 'email', 'role', 'is_email_confirmed']
        });

        console.log('\n='.repeat(80));
        console.log('USERS IN DATABASE');
        console.log('='.repeat(80));

        if (users.length === 0) {
            console.log('\nNo users found in database');
        } else {
            console.log(`\nTotal users: ${users.length}\n`);
            users.forEach((user: UserAttributes) => {
                console.log('─'.repeat(80));
                console.log(`ID:              ${user.id}`);
                console.log(`Name:            ${user.name}`);
                console.log(`Email:           ${user.email}`);
                console.log(`Role:            ${user.role}`);
                console.log(`Email Confirmed: ${user.is_email_confirmed ? '✓ Yes' : '✗ No'}`);
            });
            console.log('─'.repeat(80));
        }

        console.log('\n' + '='.repeat(80));
        await models.sequelize.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

listUsers();
