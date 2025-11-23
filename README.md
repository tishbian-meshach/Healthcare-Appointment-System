# Healthcare Management System

A comprehensive healthcare management system built with microservices architecture using Spring Boot and Next.js.

## Architecture

- **Eureka Server**: Service discovery
- **API Gateway**: Centralized API routing
- **Microservices**:
  - Doctor Service (Port 8081)
  - Patient Service (Port 8082)
  - Appointment Service (Port 8083)
  - Reviews Service (Port 8086)
  - Medical Details Service (Port 8087)
  - Notifications Service (Port 8088)
  - Payment Service (Port 8089)
- **Frontend**: Next.js application (Port 3000)

## Prerequisites

- Docker and Docker Compose
- At least 4GB RAM available
- Git

## Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd healthcare-system
   ```

2. **Configure Environment Variables**
   Edit the `.env` file with your actual credentials:
   ```env
   EMAIL_USERNAME=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```

3. **Start All Services**
   ```bash
   docker-compose up -d
   ```

   This will start services in the correct order:
   - Eureka Server → Microservices → API Gateway → Frontend

4. **Check Service Health**
   ```bash
   docker-compose ps
   ```

5. **View Logs**
   ```bash
   # All services
   docker-compose logs -f

   # Specific service
   docker-compose logs -f api-gateway
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Eureka Dashboard: http://localhost:8761
   - API Gateway: http://localhost:8080

## Service Startup Order

The docker-compose.yml ensures services start in the correct dependency order:

1. **Eureka Server** - Service discovery (required by all microservices)
2. **Database Services** - SQLite databases for each service
3. **Microservices** - All backend services start simultaneously after Eureka
4. **API Gateway** - Routes requests to appropriate microservices
5. **Frontend** - Next.js application

## Development Setup

If you prefer to run services individually for development:

1. **Start Eureka Server**
   ```bash
   cd Backend/Eureka\ Server/Eureka-Server
   ./mvnw spring-boot:run
   ```

2. **Start Microservices** (in separate terminals)
   ```bash
   # Doctor Service
   cd Backend/Doctor\ Service/Doctor-Service
   ./mvnw spring-boot:run

   # Patient Service
   cd Backend/Patient\ Service/Patient-Service
   ./mvnw spring-boot:run

   # And so on for other services...
   ```

3. **Start API Gateway**
   ```bash
   cd Backend/API\ Gateway/API-Gateway
   ./mvnw spring-boot:run
   ```

4. **Start Frontend**
   ```bash
   cd Frontend
   npm install
   npm run dev
   # Or if using pnpm:
   # pnpm install
   # pnpm dev
   ```
   
   **Note**: Make sure you're in the `Frontend` directory (case-sensitive) when running the frontend commands.

## Environment Configuration

### Required Environment Variables

- **EMAIL_USERNAME**: Gmail address for notifications
- **EMAIL_PASSWORD**: Gmail app password (not regular password)
- **STRIPE_SECRET_KEY**: Stripe secret key for payments
- **STRIPE_PUBLISHABLE_KEY**: Stripe publishable key

### Database

Each service uses its own SQLite database stored in `Backend/data/`.

## API Documentation

Once services are running, access Swagger documentation at:
- API Gateway: http://localhost:8080/swagger-ui.html

## Troubleshooting

### Common Issues

1. **Port Conflicts**
   ```bash
   # Check what's using ports
   netstat -tulpn | grep :8080

   # Stop conflicting services or change ports in docker-compose.yml
   ```

2. **Service Startup Failures**
   ```bash
   # Check service logs
   docker-compose logs <service-name>

   # Restart specific service
   docker-compose restart <service-name>
   ```

3. **Database Issues**
   ```bash
   # Reset databases
   docker-compose down -v
   docker-compose up -d
   ```

4. **Turbopack Build Errors (Frontend)**
   If you see "Next.js inferred your workspace root, but it may not be correct":
   - Ensure you're in the `Frontend` directory (case-sensitive on some systems)
   - The `next.config.mjs` includes `turbo.root` configuration to fix this
   - Try clearing Next.js cache:
     ```bash
     rm -rf .next
     pnpm dev
     ```

### Health Checks

All services include health check endpoints:
- `/actuator/health` - Service health status
- `/actuator/info` - Service information

## Features

- **Patient Management**: Registration, profiles, medical details
- **Doctor Management**: Registration, availability, specializations
- **Appointment Booking**: Real-time scheduling with Stripe payments
- **Reviews & Ratings**: Doctor feedback system
- **Notifications**: Email notifications for appointments
- **Transaction History**: Payment tracking for patients

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with Docker setup
5. Submit a pull request

## License

This project is licensed under the MIT License.