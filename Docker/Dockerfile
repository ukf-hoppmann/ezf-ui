FROM node:latest

# FROM nginx:latest

EXPOSE 5173



RUN apt -y update && apt -y upgrade
WORKDIR /frontend

COPY . .

RUN npm install
# RUN npm run build 

CMD ["npm", "run", "docker"]

# CMD tail -f /dev/null




# 



### docker comands
# docker build . -f Docker/DOCKERFILE -t frontend
# docker run -d --name ezf-frontend frontend
# docker stop <container id> or <container name>
# docker exec -it <container id> /bin/bash
# docker ps -a
# docker container rm <container id> or <container name>

# docker container prune
# docker image prune

# docker build . -f Docker/DOCKERFILE -t frontend && docker container rm ezf-frontend && docker run -d -p 127.0.0.1:5173:5173 --name ezf-frontend frontend 

# docker run -it --expose 8008 -p 8008:8008 myContainer
# docker stop ezf-frontend && docker build . -f Docker/DOCKERFILE -t frontend && docker container rm ezf-frontend && docker run -d -p 127.0.0.1:5173:5173 --name ezf-frontend frontend 
