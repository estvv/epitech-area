import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Request } from 'express';
import { Profile } from 'passport';
import User from '../models/user.js';
import Key from '../models/key.js';
import Service from '../models/service.js';

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_CALLBACK_URL) {
    throw new Error("GitHub OAuth environment variables missing.");
}
if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.GITHUB_CALLBACK_URL) {
    throw new Error("GitHub OAuth environment variables missing.");
}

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
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      passReqToCallback: true,
      scope: ["repo", "user"],
    },
    async (req: any, accessToken: string, refreshToken: string, profile: Profile, done: any) => {
      try {
        const user = req.user;
        const service = await Service.findOne({where: {name : "github"}});

        console.log('== GitHub OAuth ==');
        console.log('Access Token:', accessToken);
        console.log('Refresh Token:', refreshToken);
        console.log('Profile:', profile);

        if (!user) {
            return done(null, false, { message: "User must be logged in to connect GitHub" });
        }
        if (!service) {
            return done(null, false, { message: "github service not found." });
        }

        // Update service key if already exists
        if (user.getKey(service?.code)) {
            user.updateKeys(service?.code, { api_key: accessToken, refresh_key: refreshToken, expires_in: 315360000 })
        } else {
            // Create new service key if no related key is present
            let expirationDate: Date = new Date()
            expirationDate.setFullYear(expirationDate.getFullYear() + 10)

            await Key.create({
                user_id : user?.id,
                service_code : service?.code,
                api_key : accessToken,
                expires_at : expirationDate,
                refresh_key : refreshToken
            });
        }
        console.log('GitHub OAuth successful');
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

export default passport;
