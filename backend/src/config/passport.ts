import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy, Profile } from 'passport-github2';
import { Strategy as OIDCStrategy } from "passport-openidconnect";

// Models
import User from '@/models/user.js';

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_CALLBACK_URL) {
    throw new Error('GitHub OAuth environment variables missing.');
}
if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.GITHUB_CALLBACK_URL) {
    throw new Error('GitHub OAuth environment variables missing.');
}

if (!process.env.MICROSOFT_CLIENT_ID ||
    !process.env.MICROSOFT_CLIENT_SECRET ||
    !process.env.MICROSOFT_TENANT_ID ||
    !process.env.MICROSOFT_CALLBACK_URL ||
    !process.env.MICROSOFT_REDIRECT_URL ||
    !process.env.MICROSOFT_POST_LOGOUT_REDIRECT_URL)
{
    throw new Error('Microsoft OAuth environment variables missing.');
};

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },
        async (accessToken, refreshToken, profile, done) => {
            console.log("Google debug print");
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
                    existingUser.isEmailConfirmed = true;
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
        async (accessToken: string, refreshToken: string, profile: Profile, done: (err: any, user?: User | null, info?: string) => void) => {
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
                    existingUser.isEmailConfirmed = true;
                    existingUser.github_id = profile.id;
                    await existingUser.save();
                    user = existingUser;
                }
                console.log('GitHub OAuth successful');
                await user?.updateKeys('github', { api_key: accessToken, refresh_key: refreshToken, expires_in: 315360000 });
                done(null, user);
            } catch (err) {
                done(err);
            }
        }
    )
);

passport.use(
  "azure_ad_openid",
    new OIDCStrategy(
        {
            issuer: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/v2.0`,
            authorizationURL: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/oauth2/v2.0/authorize`,
            tokenURL: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/oauth2/v2.0/token`,
            userInfoURL: "https://graph.microsoft.com/oidc/userinfo",
            clientID: process.env.MICROSOFT_CLIENT_ID,
            clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
            callbackURL: process.env.MICROSOFT_CALLBACK_URL,
            scope: ["openid", "profile", "email", "offline_access"],
        },
        async (issuer, sub, profile, accessToken, refreshToken, done) => {
            console.log("Microsoft debug print");
            try {
                const email = profile?.emails?.[0]?.value ||
                    profile?.json?.email ||
                    profile?.json?.preferred_username;

                const microsoftId = profile?.id || profile?.json?.sub;

                if (!email || !microsoftId) {
                    console.error("Missing Microsoft profile fields:", profile);
                    return done(new Error("Invalid Microsoft profile"));
                }

                 // User handling
                let user = await User.findOne({ where: { microsoft_id: microsoftId } });
                const existingUser = await User.findOne({ where: { email } });
                if (!user && !existingUser) {
                    console.log('Creating new user for Microsoft OAuth');
                    user = await User.create({
                        name: email ?? '',
                        email,
                        role: 'user',
                        microsoft_id: profile.id
                    });
                } else if (!user && existingUser) {
                    console.log('Linking Microsoft account to existing user:', existingUser.id);
                    existingUser.isEmailConfirmed = true;
                    existingUser.microsoft_id = profile.id;
                    await existingUser.save();
                    user = existingUser;
                }
                console.log('Microsoft OAuth successful');
                await user?.updateKeys('microsoft', { api_key: accessToken, refresh_key: refreshToken, expires_in: 315360000 });
                // User handling
                return done(null, user);
            } catch (err) {
                return done(err);
            }
        }
    )
);


// passport.use(
//   "azure_ad_openid",
//     new OIDCStrategy(
//         {
//             issuer: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/v2.0`,
//             authorizationURL: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/oauth2/v2.0/authorize`,
//             tokenURL: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/oauth2/v2.0/token`,
//             userInfoURL: "https://graph.microsoft.com/oidc/userinfo",
//             clientID: process.env.MICROSOFT_CLIENT_ID,
//             clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
//             callbackURL: process.env.MICROSOFT_CALLBACK_URL,
//             scope: ["openid", "profile", "email", "offline_access"],
//         },
//         async (issuer, sub, profile, accessToken, refreshToken, done) => {
//             try {
//                 console.log("Microsoft debug print");

//                 const email = profile?.emails?.[0]?.value ||
//                     profile?.json?.email ||
//                     profile?.json?.preferred_username;

//                 const microsoftId = profile?.id || profile?.json?.sub;

//                 if (!email || !microsoftId) {
//                     console.error("Missing Microsoft profile fields:", profile);
//                     return done(new Error("Invalid Microsoft profile"));
//                 }

//                  // User handling
//                 let user = await User.findOne({ where: { microsoft_id: microsoftId } });
//                 const existingUser = await User.findOne({ where: { email } });
//                 if (!user && !existingUser) {
//                     console.log('Creating new user for Microsoft OAuth');
//                     user = await User.create({
//                         name: email ?? '',
//                         email,
//                         role: 'user',
//                         microsoft_id: profile.id
//                     });
//                 } else if (!user && existingUser) {
//                     console.log('Linking Microsoft account to existing user:', existingUser.id);
//                     existingUser.isEmailConfirmed = true;
//                     existingUser.microsoft_id = profile.id;
//                     await existingUser.save();
//                     user = existingUser;
//                 }
//                 console.log('Microsoft OAuth successful');
//                 await user?.updateKeys('microsoft', { api_key: accessToken, refresh_key: refreshToken, expires_in: 315360000 });
//                 // User handling
//                 return done(null, user);
//             } catch (err) {
//                 return done(err);
//             }
//         }
//     )
// );

export default passport;
