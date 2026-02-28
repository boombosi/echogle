# Echogle Server - Project Context

## Project Overview
**Echogle Server** is the backend application for the Echogle English learning platform. It is a Spring Boot application that manages english articles, translations, audio resources, and user vocabulary data. The application is designed to support a frontend web application (React-based) providing features like article reading with difficulty levels, vocabulary tracking, and audio playback.

## Tech Stack
- **Language:** Java 17
- **Framework:** Spring Boot 3.2.3
- **Database:** MySQL 8.0+
- **ORM:** MyBatis Plus 3.5.5
- **Mapping:** MapStruct 1.6.3
- **Utils:** Lombok, Caffeine (Caching), BCrypt (Security)
- **Cloud:** Tencent Cloud SES (Email Service)
- **Build Tool:** Maven

## Architecture & Conventions

### Directory Structure
The project follows a standard Spring Boot layered architecture:
- **`src/main/java/com/echogle/server/`**
    - **`controller/`**: REST API endpoints. Returns `ApiResponse<T>`.
    - **`service/`**: Business logic layer.
    - **`mapper/`**: MyBatis data access interfaces.
    - **`entity/`**: Database Data Objects (DO), corresponding to DB tables.
    - **`dto/`**: Data Transfer Objects for incoming requests.
    - **`vo/`**: View Objects for outgoing responses.
    - **`convert/`**: MapStruct converters for bean mapping (DTO <-> Entity <-> VO).
    - **`common/`**: Shared utilities like `ApiResponse`, `PageResult`.
    - **`config/`**: Configuration classes (Web, MyBatis, Tencent Cloud).

### Key Configuration
- **Server Port:** `8081`
- **Database Connection:** `jdbc:mysql://127.0.0.1:3306/echogle` (Username: `__REPLACE_ME__`, Password: `__REPLACE_ME__`)
- **MyBatis:**
    - Mapper locations: `classpath*:/mapper/**/*.xml`
    - Underscore-to-camelCase mapping enabled.
    - Global ID type: `AUTO`
    - Logic delete: field `isDeleted` (1=deleted, 0=active)

### Development Standards
- **API Response:** All controllers should return `ApiResponse<T>`.
- **Pagination:** Use `BasePageQuery` for requests and `PageResult<T>` for responses.
- **Lombok:** Extensively used for boilerplate code (`@Data`, `@RequiredArgsConstructor`).
- **Dependency Injection:** Constructor injection via `@RequiredArgsConstructor` is preferred over `@Autowired`.
- **Logging:** SQL logging is enabled via `StdOutImpl` in `application.yml`.
- **Code Quality:** 
  - Write clear, concise, and understandable comments for humans.
  - Ensure code is syntactically correct and compilable before saving.
  - Verify that the code satisfies the functional requirements and runs as expected.

## Building and Running

### Prerequisites
- JDK 17+
- Maven 3.6+
- MySQL Database running on localhost:3306 with schema `echogle`

### Commands
- **Build Project:**
  ```bash
  mvn clean install
  ```
- **Run Application:**
  ```bash
  mvn spring-boot:run
  ```
- **Run Tests:**
  ```bash
  mvn test
  ```

## Key Documentation
- **Requirements:** `requirements-web.md` (Detailed functional requirements)
- **Configuration:** `src/main/resources/application.yml`
