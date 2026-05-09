# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Runtime
FROM node:20-alpine
WORKDIR /app
# Security: Run as non-root user
RUN addgroup -S nodegroup && adduser -S nodeuser -G nodegroup
COPY --from=builder /app/package*.json ./
RUN npm install --only=production
COPY --from=builder /app/src ./src

USER nodeuser
EXPOSE 5000
CMD ["node", "src/server.js"]
