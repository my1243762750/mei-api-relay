FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
ARG NPM_REGISTRY=https://registry.npmjs.org/
RUN npm ci --no-audit --no-fund --registry="$NPM_REGISTRY" --replace-registry-host=always
COPY . .
ARG PUBLIC_ORIGIN=http://localhost:8080
ARG MEI_TRUSTED_EDGE_IP
ENV PUBLIC_ORIGIN=${PUBLIC_ORIGIN}
RUN npm run build && node build-proxy.mjs

FROM nginx:1.28-alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY --from=build /app/default.conf /etc/nginx/conf.d/default.conf
