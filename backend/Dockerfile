FROM node:24

WORKDIR /app

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY backend/src ./src
COPY backend/database ./database
COPY docs ./docs

EXPOSE 3000

CMD ["npm", "start"]