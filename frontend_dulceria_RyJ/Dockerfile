FROM node:lts-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . ./
# URL del backend publicado (Vite la incrusta en el código al compilar)
ARG VITE_BASE_URL_ENDPOINT=https://dulceria-rj-api.onrender.com/api/v1/
ENV VITE_BASE_URL_ENDPOINT=$VITE_BASE_URL_ENDPOINT
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/nginx.conf
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build-stage /app/dist /usr/share/nginx/html

EXPOSE 85
CMD [ "nginx", "-g", "daemon off;" ]