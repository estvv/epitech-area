# Base
FROM node:22.19.0-alpine AS base

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY ./src/ /app/src

COPY ./public/ /app/public

COPY next.config.js ./

COPY postcss.config.js ./

COPY tailwind.config.js ./

COPY tsconfig*.json ./

EXPOSE $PORT

# Dev
FROM base AS dev

ENV NODE_ENV=development

ENTRYPOINT ["npm", "run", "dev"]

# Prod
FROM base AS prod

ENV NODE_ENV=production

RUN npm run build

ENTRYPOINT ["npm", "run", "start"]
