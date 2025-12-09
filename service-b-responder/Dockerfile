# service-b-responder/Dockerfile
FROM node:18-alpine

WORKDIR /app

# copy package and install dev deps (we need ts-node-dev for dev script)
COPY package.json package-lock.json* ./
RUN npm install --silent

COPY . .

EXPOSE 4000
ENV PORT=4000

CMD ["npm", "run", "dev"]
