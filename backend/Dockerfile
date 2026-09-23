FROM node:24

WORKDIR /app

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY backend/src ./src
COPY backend/database ./database
COPY backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
COPY docs ./docs

RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "start"]
