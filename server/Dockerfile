FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production PORT=5000
EXPOSE 5000
RUN mkdir -p uploads && chown node:node uploads
USER node
CMD ["node", "server.js"]
