# backend
FROM node:22.19.0-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --include=dev

COPY tsconfig*.json ./

COPY src/ ./src

RUN npm run build

EXPOSE $PORT

CMD ["node", "dist/watcher.js"]
