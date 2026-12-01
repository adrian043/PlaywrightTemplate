FROM mcr.microsoft.com/playwright:v1.51.1-jammy

WORKDIR /app

# Install Node dependencies (including devDependencies for tests)
COPY package*.json ./
RUN npm ci

# Copy the rest of the project
COPY . .

# Default command: run all Playwright tests as configured in playwright.config.js
CMD [ "npx", "playwright", "test" ]