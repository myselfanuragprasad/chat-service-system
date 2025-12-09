# ui/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --silent

COPY . .

EXPOSE 5173
ENV PORT=5173
# Allow Vite to listen on all interfaces
ENV HOST=0.0.0.0

CMD ["npm", "run", "dev"]
