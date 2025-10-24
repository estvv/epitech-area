import { Configuration, LogLevel } from "@azure/msal-node";

if (!process.env.MICROSOFT_CLIENT_ID ||
    !process.env.MICROSOFT_CLIENT_SECRET ||
    !process.env.MICROSOFT_TENANT_ID ||
    !process.env.MICROSOFT_CALLBACK_URL ||
    !process.env.MICROSOFT_REDIRECT_URL ||
    !process.env.MICROSOFT_POST_LOGOUT_REDIRECT_URL)
{
    throw new Error('Microsoft OAuth environment variables missing.');
};

const msalConfig: Configuration = {
  auth: {
    clientId: process.env.MICROSOFT_CLIENT_ID!,
    authority: `https://login.microsoftonline.com/common`,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
  },
  system: {
    loggerOptions: {
      loggerCallback(loglevel: LogLevel, message: string) {
        console.log(message);
      },
      piiLoggingEnabled: false,
      logLevel: LogLevel.Info,
    },
  },
};

export default msalConfig;
