# web
FROM node:22.19.0-alpine

WORKDIR /app

COPY src/ /app/

RUN npm install

EXPOSE $PORT

# RUN npm run build

# ENTRYPOINT ["npm", "run", "start"]

ENTRYPOINT ["npm", "run", "dev"]
