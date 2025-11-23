FROM maven:3.9.5-eclipse-temurin-17 AS build
WORKDIR /app

RUN apt-get update && apt-get install -y sqlite3 && rm -rf /var/lib/apt/lists/*
# copy pom, maven wrapper (optional) and download deps
COPY pom.xml ./
COPY mvnw* ./
# If you use mvnw from repo, ensure it is executable:
# RUN chmod +x mvnw
RUN mvn -B dependency:go-offline

# copy sources and build
COPY src ./src
RUN mvn -B clean package -DskipTests

# Stage 2 — runtime image (smaller)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Install curl for healthchecks
RUN apk add --no-cache curl

# Copy the built jar from the build stage; match whatever JAR is created
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "/app/app.jar"]