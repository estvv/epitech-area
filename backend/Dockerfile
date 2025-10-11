# Base
FROM node:22.19.0-alpine as base

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY tsconfig*.json ./

COPY src/ ./src

COPY docs/ ./docs

COPY data/ ./data

EXPOSE $PORT

# Dev
FROM base AS dev

ENV NODE_ENV=development

COPY certs ./certs

ARG TARGET="src/server.ts"
ENV TARGET=$TARGET

CMD npx tsx watch "$TARGET"

# Prod
FROM base AS prod

ENV NODE_ENV=production

RUN npm run build

CMD ["npm", "run", "start"]
