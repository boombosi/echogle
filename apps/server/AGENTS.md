# Repository Guidelines

## Project Structure & Module Organization
This repository is a Spring Boot backend (`Java 17`) for Echogle. Source code is under `src/main/java/com/echogle/server` and follows layered design: `controller`, `service`, `service/impl`, `mapper`, `entity`, `dto`, `vo`, `convert`, `config`, and `common`. SQL mapper XML files live in `src/main/resources/mapper`. Runtime configs are in `src/main/resources/application.yml` and `application.properties`. Tests are in `src/test/java`.

## Build, Test, and Development Commands
- `mvn clean install`: compile, run tests, and build artifacts.
- `mvn test`: run JUnit 5 + Spring Boot tests only.
- `mvn spring-boot:run`: start local server (default port `8081`).
- `mvn -DskipTests package`: package quickly when tests are unchanged.

## Coding Style & Naming Conventions
Use 4-space indentation and UTF-8 files without BOM. Keep package names lowercase (`com.echogle.server.*`). Class naming patterns are enforced by existing code: `*Controller`, `*Service`, `*ServiceImpl`, `*Mapper`, `*DO`, `*DTO`, `*VO`. Prefer constructor injection (`@RequiredArgsConstructor`) over field injection. Keep controller responses wrapped in `ApiResponse<T>`.

Write code for humans first: keep methods short, naming explicit, and logic straightforward. Avoid over-engineering and deeply nested branches.

Comments must be professional Chinese comments and should explain intent, constraints, or non-obvious decisions. Do not add redundant comments that only repeat code behavior.
When writing or modifying code, always add necessary Chinese comments for key logic, boundary handling, and important tradeoffs so the code remains easy to maintain.

## Testing Guidelines
Use `spring-boot-starter-test` (JUnit 5). Name test classes `*Test` and methods with clear behavior intent (example: `loginShouldFailWhenPasswordWrong`). Cover service logic, auth/JWT boundaries, mapper queries, and exception paths. Run `mvn test` before every PR.

## Commit & Pull Request Guidelines
Current history is minimal (`第一次提交`), so use a consistent convention going forward: `type(scope): summary` (example: `feat(user): add email code validation`). Keep commits focused and buildable. PRs should include:
- change summary and rationale,
- linked issue/task,
- API change notes (request/response or status code changes),
- test evidence (`mvn test` output or screenshots for failing/recovered cases).

## Security & Configuration Tips
`application.yml` currently contains local credentials and cloud keys. Treat them as development-only; move secrets to environment variables before merge/deploy. Keep `requirements-web.md` as the product baseline while features are still under active development.
