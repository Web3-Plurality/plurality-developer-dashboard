FROM node:20
RUN apt-get update
RUN mkdir /app
WORKDIR /app
COPY package.json /app/
RUN npm install --legacy-peer-deps
COPY . /app/
EXPOSE 3000
CMD ["npm", "run", "prod"]
