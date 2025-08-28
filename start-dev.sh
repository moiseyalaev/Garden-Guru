#!/bin/bash

echo "🌱 Starting Garden Guru Development Environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Start the full stack with Docker Compose
echo "🚀 Starting all services with Docker Compose..."
docker-compose up --build

echo "✅ Garden Guru is now running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
