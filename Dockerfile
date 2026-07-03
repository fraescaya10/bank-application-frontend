# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine AS runner

COPY --from=builder /app/dist/bank-application-frontend/browser /usr/share/nginx/html

COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# URL del backend usada por el proxy /api. Sirve para cuando se despliega en el mismo host que el backend.
ENV BACKEND_URL=http://app:8080

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
