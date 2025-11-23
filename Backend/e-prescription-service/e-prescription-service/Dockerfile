# Stage 1: Build
FROM maven:3.9.5-eclipse-temurin-17 AS build

WORKDIR /app

# Install SQLite
RUN apt-get update && apt-get install -y sqlite3

# Copy Maven files
COPY pom.xml ./
COPY mvnw* ./

# Download dependencies
RUN mvn -B dependency:go-offline

# Copy source code and build
COPY src ./src
RUN mvn -B clean package -DskipTests

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy jar from build stage
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8090

CMD ["java", "-jar", "app.jar"]