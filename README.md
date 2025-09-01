# ToDo List API - NestJS Backend

A NestJS-based RESTful API for managing to-do lists with authentication, logging, caching, and rate limiting.

## Features

- CRUD operations for tasks
- JWT authentication
- Logging (file and MongoDB)
- MySQL database integration
- Rate limiting
- API documentation with Swagger
- Prometheus metrics
- Docker support

## Prerequisites

- Node.js (>= 16.x)
- Docker and Docker Compose
- MySQL (if running without Docker)
- Redis (if running without Docker)
- MongoDB (if running without Docker)

## Running the Application

### With Docker (Recommended)

1. Make sure Docker and Docker Compose are installed
2. Clone the repository
3. Navigate to the project directory
4. Run the start script:

```bash
# Give execution permission to the script
chmod +x start.sh
# Run the script
./start.sh
```
Or manually...
 
# Build and start containers
docker-compose down
docker-compose build
docker-compose up -d

echo "API is starting at http://localhost:3000"
echo "Swagger documentation will be available at http://localhost:3000/api/docs"

# Show logs
echo "Showing API logs..."
docker-compose logs -f api


The API will be available at `http://localhost:3000`.
The Swagger documentation will be available at `http://localhost:3000/api/docs`.
The Prometheus metrics will be available at `http://localhost:3000/metrics`.

### Without Docker

1. Make sure you have Node.js installed
2. Clone the repository
3. Navigate to the project directory
4. Install dependencies:

```bash
npm install
```

5. Configure the environment variables in the `.env` file
6. Start the application:

```bash
npm run start:dev
```

## API Endpoints

### Authentication

- **POST** `/auth/register`: Register a new user
  - Body: `{ "username": "johndoe", "email": "john.doe@example.com", "password": "StrongP@ss123" }`

- **POST** `/auth/login`: Login with credentials
  - Body: `{ "username": "johndoe", "password": "StrongP@ss123" }`

### Task Management

- **POST** `/tasks`: Create a new task
  - Auth: Bearer Token
  - Body: `{ "title": "Task title", "description": "Task description" }`

- **GET** `/tasks`: Retrieve all tasks
  - Auth: Bearer Token
  - Query parameters: 
    - `status`: Filter by status (`pending` or `completed`)
    - `page`: Page number (default: 1)
    - `limit`: Items per page (default: 10)

- **GET** `/tasks/:id`: Retrieve a specific task by ID
  - Auth: Bearer Token

- **PUT** `/tasks/:id`: Update an existing task
  - Auth: Bearer Token
  - Body: `{ "title": "Updated title", "description": "Updated description", "status": "completed" }`

- **DELETE** `/tasks/:id`: Delete a task
  - Auth: Bearer Token

### Metrics

- **GET** `/metrics`: Get Prometheus metrics

## Testing

Run tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:cov
```

## Troubleshooting

If you encounter any issues with Docker, try these steps:

1. Stop the containers:
```bash
docker-compose down
```

2. Remove all volumes:
```bash
docker-compose down -v
```

3. Rebuild the containers:
```bash
docker-compose up --build -d
```

## Implementation Details

- **NestJS Framework**: Structured around modules, controllers, and services
- **TypeORM**: Used for database interaction
- **JWT Authentication**: Securing endpoints
- **Winston Logger**: Custom logging to files and MongoDB
- **Rate Limiting**: Preventing abuse
- **Swagger**: API documentation
- **Prometheus**: Metrics for monitoring

## Project Structure

```
src/
├── auth/                  # Authentication module
│   ├── decorators/        # Custom decorators
│   ├── dto/               # Data transfer objects
│   ├── entities/          # User entity
│   ├── guards/            # JWT guard
│   ├── interfaces/        # JWT payload interface
│   ├── strategies/        # JWT strategy
│   ├── auth.controller.ts # Auth controller
│   ├── auth.module.ts     # Auth module
│   └── auth.service.ts    # Auth service
├── logger/                # Logging module
│   ├── logger.middleware.ts # HTTP logging middleware
│   ├── logger.module.ts     # Logger module
│   └── logger.service.ts    # Logger service
├── metrics/               # Metrics module
│   ├── metrics.middleware.ts # HTTP metrics middleware
│   ├── metrics.module.ts     # Metrics module
│   ├── metrics.controller.ts # Metrics controller
│   └── metrics.service.ts    # Metrics service
├── tasks/                 # Tasks module
│   ├── dto/               # Data transfer objects
│   ├── entities/          # Task entity
│   ├── tasks.controller.ts # Tasks controller
│   ├── tasks.module.ts     # Tasks module
│   └── tasks.service.ts    # Tasks service
├── app.module.ts          # Main application module
└── main.ts                # Application entry point
```

## Sample API Requests

Here are some sample cURL commands to test the API:

### Register a User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestP@ss123"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "TestP@ss123"
  }'
```

### Create a Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement NestJS backend",
    "description": "Create a NestJS backend with all required features"
  }'
```

### Get All Tasks

```bash
curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Tasks with Filtering and Pagination

```bash
curl -X GET "http://localhost:3000/tasks?status=pending&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get a Specific Task

```bash
curl -X GET http://localhost:3000/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update a Task

```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated task title",
    "description": "Updated task description",
    "status": "completed"
  }'
```

### Delete a Task

```bash
curl -X DELETE http://localhost:3000/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Metrics

```bash
curl -X GET http://localhost:3000/metrics
```
