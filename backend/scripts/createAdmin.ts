import { Sequelize } from 'sequelize';
import User from '../src/models/user';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import bcrypt from 'bcrypt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, './../../.env') });

const sequelize = new Sequelize(
    `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
    {
        logging: false
    }
);

User.initModel(sequelize);

async function createAdmin() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connected to database');

        const args = process.argv.slice(2);

        if (args.includes('--help') || args.includes('-h')) {
            console.log(`
Usage: npm run create-admin -- <name> <email> <password>

Example:
  npm run create-admin -- "Admin User" "admin@area.com" "securepassword"

Options:
  --update-existing    If user exists, update their role to admin
  --help, -h          Show this help message
            `);
            process.exit(0);
        }

        const updateExisting = args.includes('--update-existing');
        const filteredArgs = args.filter(arg => !arg.startsWith('--'));

        if (filteredArgs.length < 3) {
            console.error('❌ Missing required arguments!');
            console.log('\nUsage: npm run create-admin -- <name> <email> <password>');
            console.log('Example: npm run create-admin -- "Admin User" "admin@area.com" "securepassword"');
            console.log('\nFor more help: npm run create-admin -- --help');
            process.exit(1);
        }

        const [name, email, password] = filteredArgs;

        if (!name || !email || !password) {
            console.error('❌ All fields are required!');
            process.exit(1);
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            if (updateExisting) {
                existingUser.role = 'admin';
                existingUser.isEmailConfirmed = true;
                await existingUser.save();
                console.log(`✅ User ${email} has been updated to admin role!`);
                console.log(`   ID: ${existingUser.id}`);
                console.log(`   Name: ${existingUser.name}`);
                console.log(`   Email: ${existingUser.email}`);
                console.log(`   Role: ${existingUser.role}`);
            } else {
                console.error(`❌ User with email ${email} already exists!`);
                console.log('💡 Use --update-existing flag to update this user to admin role');
                process.exit(1);
            }
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);

            const admin = await User.create({
                name,
                email,
                password: hashedPassword,
                role: 'admin',
                isEmailConfirmed: true,
                emailConfirmationToken: null,
                emailConfirmationTokenExpiry: null
            });

            console.log('✅ Admin user created successfully!');
            console.log(`   ID: ${admin.id}`);
            console.log(`   Name: ${admin.name}`);
            console.log(`   Email: ${admin.email}`);
            console.log(`   Role: ${admin.role}`);
        }

    } catch (error) {
        console.error('❌ Error creating admin user:', error);
        process.exit(1);
    } finally {
        await sequelize.close();
    }
}

createAdmin();

