FROM node:22-alpine AS build
WORKDIR /src/renova-ui
COPY --from=ui package*.json ./
RUN npm ci
COPY --from=ui . ./
RUN npm run build

WORKDIR /src/renova-portal
COPY package*.json ./
RUN npm ci
COPY . ./
COPY --from=api /app /api
RUN node /api/dist/main.js & \
  until wget -qO- http://127.0.0.1:3333/health; do sleep 1; done && \
  API_URL=http://127.0.0.1:3333 npm run build && \
  npm prune --omit=dev && \
  rm -rf .next/cache /src/renova-ui/node_modules

FROM node:22-alpine
WORKDIR /src/renova-portal
ENV NODE_ENV=production
COPY --from=build --chown=node:node /src /src
USER node
EXPOSE 3001
CMD ["npm", "start"]
