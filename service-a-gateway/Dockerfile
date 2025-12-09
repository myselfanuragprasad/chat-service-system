# service-a-gateway/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --silent

COPY . .

EXPOSE 3000
ENV PORT=3000

CMD ["npm", "run", "dev"]
