FROM node:20-alpine

WORKDIR /app

# Copy root package.json
COPY package.json ./

# Copy package manifests
COPY packages/core/package.json ./packages/core/
COPY packages/dashboard/package.json ./packages/dashboard/

# Install all dependencies
RUN npm install && \
    cd packages/core && npm install && \
    cd ../dashboard && npm install

# Copy source files
COPY packages/ ./packages/

EXPOSE 3000

CMD ["sh", "-c", "cd packages/dashboard && npm run dev"]
