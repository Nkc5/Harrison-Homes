
FROM node:latest
WORKDIR /app
COPY . /app
RUN npm install
RUN npm run build
EXPOSE 8080
CMD ["node", "dist/index.js"]

