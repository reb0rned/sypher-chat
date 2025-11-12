FROM node:20-alpine

WORKDIR /app

RUN corepack enable
RUN corepack prepare yarn@4.10.3 --activate

COPY package*.json ./
COPY yarn.lock ./

RUN yarn install

COPY . .

RUN yarn nx build api
RUN yarn global add pm2

CMD ["pm2-runtime", "apps/api/ecosystem.config.js"]