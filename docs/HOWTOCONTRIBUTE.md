# How to Contribute

Thank you for wanting to contribute! Here’s how to make sure your contributions are effective and consistent.

## Prerequisites
- Node.js
- Express
- PostegreSQL
- Git

## Local Installation
1. Clone the repository:
```bash
git clone <URL>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

## Git Workflow

1. Create a branch for your feature or fix:
```bash
git checkout -b feature/my-feature
```

2. Make your changes and commit:
```bash
git add .
git commit -m "feat(): add feature X"
```

3. Push your branch and open a pull request:
```bash
git push origin feature/my-feature
```

## Coding Standards
- Follow the project style (prettier)
- Write clear comments
- Add tests when necessary

## Tests

1. Run unit tests:
```bash
npm test
```

2. Add tests for your changes

## Review and Merge

- A PR must be approved by at least one maintainer

## Add an Service

The implementation of a new service depends on the authentication needs, follow the steps corresponding to your auth method.

#### No authentication
If the service doesn't need authentication, it only needs to be added to the database (no code has to be written).

#### API key
To add a services that only uses an API key, follow these steps:
1. Create the following file:
   - `backend/src/types/services/{nameOfTheService}.ts`

2. Add your service API key to the .env
```
########################################
# ExampleService OAuth2 Credentials
########################################
EXAMPLESERVICE_ROYALE_TOKEN

```

3. In `backend/src/types/services/{nameOfTheService}.ts`  declare all the types you will use in your requests.
```typescript
export type ExampleResponse = {
    data: string;
    moreData: string;
};
```

> **! The service needs to be added to the database to be usable on the platform**

#### OAuth
To add a services that uses OAuth, follow these steps:
1. Create the following files:
   - `backend/src/types/services/{nameOfTheService}.ts`
   - `backend/src/controllers/services/{nameOfTheService}.ts`

2. Add your service API variables to the .env
```
########################################
# ExampleService OAuth2 Credentials
########################################
EXAMPLESERVICE_CLIENT_ID=id
EXAMPLESERVICE_CLIENT_SECRET=secret
EXAMPLESERVICE_CALLBACK_URL=${SECURE_BACKEND_URL}/api/services/exampleService/callback

```

3. In `backend/src/types/services/{nameOfTheService}.ts`  declare all the types you will use in your requests.
```typescript
export type ExampleResponse = {
    data: string;
    moreData: string;
};
```

4. In `backend/src/controllers/services/{nameOfTheService}.ts` create a class `{nameOfTheService}Service` that implements IService:

``` typescript
import { IService } from '@/types/services.js';

export default class ExampleService implements IService {

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        // Implement the login method
    }

    async callback(req: Request, res: Response): Promise<void> {
        // Implement the callback method
    }

    async refreshToken(req: Request, res: Response): Promise<void> {
        // Implement the refreshToken method
    }

    async logout(req: Request, res: Response): Promise<void> {
        // Implement the logout method
    }
}
```

The service key needs to be updated in the users keys when login occurs
``` typescript
user.updateKeys('serviceName', { api_key, refresh_key, expires_in: 3600 }); // change name and expiration time
```

> **! We encourage you to use passport.js to implement service authentication**

5. Create a passport for you service (not mandatory)
In `backend/src/config/passport.ts` add a passport for your service

```typescript
passport.use(
    "passportName",
    new ExampleStrategy(
        {
            clientID: process.env.EXAMPLESERVICE_CLIENT_ID,
            clientSecret: process.env.EXAMPLESERVICE_CLIENT_SECRET,
            callbackURL: process.env.EXAMPLESERVICE_CALLBACK_URL
        },
        async (accessToken, refreshToken, profile, done) => {
            // Verify code
        }
    )
)
```

Go to : https://www.passportjs.org/ to get more information on passport

> **! The service needs to be added to the database to be usable on the platform**

## Add an Action

To add a new action to the project, follow these steps:
1. You need to creates multiple files in these directories:
   - `backend/src/engine/watcher/actions/{service.actionName}.ts`
   - `backend/src/engine/hooker/hooks/{service.actionName}.ts`
   - `backend/src/types/services/{nameOfTheService}.ts` (update the file if it already exists)

2. In the `backend/src/types/services/{nameOfTheService}.ts`, you will need to define the types for your action and hook:

```typescript
export interface ActionTypePayload {
    // Define the payload structure for your action
}

export interface ActionTypeResult {
    // Define the result structure for your action
}
```

3. In the `backend/src/engine/watcher/actions/{service.actionName}.ts`, you will need to respect the following structure:

```typescript
export async function actionName(payload: ActionPayload<ActionTypePayload>): Promise<ActionTypeResult | null> {
    // Your action logic here
    return null;
}
```

4. In the `backend/src/engine/watcher/handler.ts`, you will need to import and use your action:

```typescript
import { actionName } from './actions/{service.actionName}';

export const reactionHandlers = {
    'service1.actionName1': createReactionHandler(actionName1),
    'service2.actionName2': createReactionHandler(actionName2),
    // Add your new action here
    'service.actionName': createReactionHandler(actionName),
};
```

5. In the `backend/src/engine/hooker/hooks/{service.actionName}.ts`, you will need to respect the following structure:

```typescript
export function cronHook(payload: ActionPayload<CronPayload>, cache: Map<number, number>): boolean {

export async function hookName(payload: ActionPayload<HookTypePayload>, ...): Promise<HookTypeResult | null> {
    // Your hook logic here
    return null;
}
```

> Make sure to replace `actionName`, `service`, `ActionTypePayload`, `ActionTypeResult`, `HookTypePayload`, and `HookTypeResult` with the actual names relevant to your action and hook.

> We highly recommend looking at existing actions and hooks for reference.

> Don't forget to type your new action and hook in the `backend/src/types/services/{nameOfTheService}.ts` file.

## Add a Reaction

To add a new reaction to the project, follow these steps:
1. You need to create a file in this directory:
    - `backend/src/engine/watcher/reactions/{service.reactionName}.ts`
    - `backend/src/types/services/{nameOfTheService}.ts` (update the file if it already exists)


2. In the `backend/src/types/services/{nameOfTheService}.ts`, you will need to define the types for your reaction:

```typescript
export type ReactionTypePayload {
    // Define the payload structure for your reaction
};

export type ReactionTypeResult {
    // Define the result structure for your reaction
};
```

3. In the `backend/src/engine/watcher/reactions/{service.reactionName}.ts`, you will need to respect the following structure:

```typescript
export async function reactionName(payload: ReactionPayload<ReactionTypePayload>): Promise<ReactionTypeResult | null> {
    // Your reaction logic here
    return null;
}
```

4. In the `backend/src/engine/watcher/handler.ts`, you will need to import and use your reaction:

```typescript
import { reactionName } from './reactions/{service.reactionName}';

export const reactionHandlers = {
    'service1.reactionName1': createReactionHandler(reactionName1),
    'service2.reactionName2': createReactionHandler(reactionName2),
    // Add your new reaction here
    'service.reactionName': createReactionHandler(reactionName),
};
```

> Make sure to replace `reactionName`, `service`, `ReactionTypePayload`, and `ReactionTypeResult` with the actual names relevant to your reaction.

> We highly recommend looking at existing reactions for reference.

> Don't forget to type your new reaction in the `backend/src/types/services/{nameOfTheService}.ts` file.
