# --- Build stage ---
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (layer caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npx ng build --configuration production

# --- Runtime stage — serve with nginx ---
FROM nginx:alpine

# Copy built Angular app to nginx html folder
COPY --from=builder /app/dist/bugdex-frontend/browser /usr/share/nginx/html

# Custom nginx config for SPA routing + API proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

