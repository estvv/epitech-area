import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';
import User from '../models/user.js';

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            callbackURL: process.env.GOOGLE_CALLBACK_URL!
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ where: { google_id: profile.id } });
                if (!user) {
                    console.log('Creating new user for Google OAuth');
                    user = await User.create({
                        name: profile.emails?.[0]?.value ?? '',
                        email: profile.emails?.[0]?.value ?? '',
                        google_id: profile.id
                    });
                    console.log('New user created:', user.id);
                }
                console.log('Google OAuth successful');
                console.log('Access Token:', accessToken);
                console.log('Refresh Token:', refreshToken);
                console.log('Profile:', profile);
                await user?.updateKeys('google', { api_key: accessToken, refresh_key: refreshToken, expires_in: 3600 });
                console.log('Updated user keys for Google');
                done(null, user);
            } catch (err) {
                console.error('Error during Google OAuth:', err);
                done(err, false);
            }
        }
    )
);

passport.use(
    new MicrosoftStrategy(
        {
            clientID: process.env.MICROSOFT_CLIENT_ID!,
            clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
            callbackURL: process.env.MICROSOFT_CALLBACK_URL!,
            scope: ['openid', 'profile', 'email', 'offline_access', 'Mail.ReadWrite', 'Mail.Send', 'Calendars.ReadWrite']
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
            try {
                let user = await User.findOne({ where: { microsoft_id: profile.id } });

                if (!user) {
                    console.log('Creating new user for Microsoft OAuth');
                    user = await User.create({
                        name: profile.displayName ?? '',
                        email: profile.emails?.[0]?.value ?? '',
                        microsoft_id: profile.id
                    });
                    console.log('New Microsoft user created:', user.id);
                }

                console.log('Microsoft OAuth successful');
                await user.updateKeys('microsoft', {
                    api_key: accessToken,
                    refresh_key: refreshToken,
                    expires_in: 3600
                });

                done(null, user);
            } catch (err) {
                console.error('Error during Microsoft OAuth:', err);
                done(err, false);
            }
        }
    )
);

export default passport;
