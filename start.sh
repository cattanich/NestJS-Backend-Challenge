#!/bin/bash

echo "Building and starting the API..."

# Build and start containers
docker-compose down
docker-compose build
docker-compose up -d

echo "API is starting at http://localhost:3000"
echo "Swagger documentation will be available at http://localhost:3000/api/docs"

# Show logs
echo "Showing API logs..."
docker-compose logs -f api
