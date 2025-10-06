import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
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

export default passport;
