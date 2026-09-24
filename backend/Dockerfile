FROM node:24-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci

EXPOSE 3000

CMD ["npm", "run", "dev"]
