# Build stage: compile the API with Maven
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

# Run stage: small Java runtime only
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 10001 invoicelab
COPY --from=build /src/target/invoicelab-api.jar app.jar
USER invoicelab
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
