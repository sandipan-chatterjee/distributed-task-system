FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build 2>/dev/null || npx tsc

# Production image
FROM base AS production
ENV NODE_ENV=production

# Copy node_modules and built files
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/src/generated ./src/generated
COPY --from=build /app/package*.json ./
COPY --from=build /app/prisma.config.ts ./
COPY --from=build /app/src/prisma ./src/prisma

# Expose port
EXPOSE 8000

# Run migrations and start server
CMD ["sh", "-c", "npx prisma db push && node dist/main.js"]
