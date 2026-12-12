FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG PUBLIC_ORIGIN=http://localhost:8080
ENV PUBLIC_ORIGIN=${PUBLIC_ORIGIN}
RUN npm run build && node build-proxy.mjs

FROM nginx:1.28-alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY --from=build /app/default.conf /etc/nginx/conf.d/default.conf
