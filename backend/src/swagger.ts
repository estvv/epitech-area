import fs from 'fs';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import type { Express } from 'express';

export const setupSwagger = (app: Express) => {
    const swaggerPath = path.join(process.cwd(), './docs/openapi.json');
    const swaggerDocument = JSON.parse(fs.readFileSync(swaggerPath, 'utf-8'));

    app.use('/docs/api', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
};
