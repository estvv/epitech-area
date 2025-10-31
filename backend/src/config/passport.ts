import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy, Profile } from 'passport-github2';

// Models
import User from '@/models/user.js';

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_CALLBACK_URL) {
    throw new Error('GitHub OAuth environment variables missing.');
}
if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.GITHUB_CALLBACK_URL) {
    throw new Error('GitHub OAuth environment variables missing.');
}

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ where: { google_id: profile.id } });
                const existingUser = await User.findOne({ where: { email: profile.emails?.[0]?.value } });
                if (!user && !existingUser) {
                    console.log('Creating new user for Google OAuth');
                    user = await User.create({
                        name: profile.emails?.[0]?.value ?? '',
                        email: profile.emails?.[0]?.value ?? '',
                        role: 'user',
                        google_id: profile.id
                    });
                    console.log('New user created:', user.id);
                } else if (!user && existingUser) {
                    console.log('Linking Google account to existing user:', existingUser.id);
                    existingUser.is_email_confirmed = true;
                    existingUser.google_id = profile.id;
                    await existingUser.save();
                    user = existingUser;
                }
                console.log('Google OAuth successful');
                await user?.updateKeys('google', { api_key: accessToken, refresh_key: refreshToken, expires_in: 3600 });
                done(null, user || undefined);
            } catch (err) {
                console.error('Error during Google OAuth:', err);
                done(err, false);
            }
        }
    )
);

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
            scope: ['repo', 'user']
        },
        async (accessToken: string, refreshToken: string, profile: Profile, done: (err: Error | null, user?: User | null, info?: string) => void) => {
            try {
                let user = await User.findOne({ where: { github_id: profile.id } });
                const existingUser = await User.findOne({ where: { email: profile.emails?.[0]?.value } });
                if (!user && !existingUser) {
                    console.log('Creating new user for GitHub OAuth');
                    user = await User.create({
                        name: profile.emails?.[0]?.value ?? '',
                        email: profile.emails?.[0]?.value ?? '',
                        role: 'user',
                        github_id: profile.id
                    });
                } else if (!user && existingUser) {
                    console.log('Linking GitHub account to existing user:', existingUser.id);
                    existingUser.is_email_confirmed = true;
                    existingUser.github_id = profile.id;
                    await existingUser.save();
                    user = existingUser;
                }
                console.log('GitHub OAuth successful');
                await user?.updateKeys('github', { api_key: accessToken, refresh_key: refreshToken, expires_in: 315360000 });
                done(null, user);
            } catch (err) {
                done(err as Error);
            }
        }
    )
);

export default passport;
