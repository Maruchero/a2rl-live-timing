FROM node:20-alpine

# Install basic development tools
RUN apk add --no-cache git bash

WORKDIR /app
