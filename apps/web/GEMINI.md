# Repository Guidelines

## Project Structure & Module Organization
- `src/` contains all application code.
- `src/pages/` holds route-level pages (for example `src/pages/home`, `src/pages/article-detail`, `src/pages/vocabulary`).
- `src/components/` stores reusable UI (`common/`, `layout/`, `ui/`, `article/`, `vocabulary/`).
- `src/api/` contains Axios-based request wrappers; `src/router/index.tsx` defines route mapping.
- `src/context/` and `src/types/` hold shared state and TypeScript models.
- `public/` stores static assets (icons, audio), and `dist/` is build output.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start Vite dev server for local development.
- `npm run build`: create production bundle in `dist/`.
- `npm run preview`: preview the built app locally.
- `npm run lint`: run ESLint for code quality checks.

## Coding Style & Naming Conventions
- Use TypeScript + React function components; keep code compatible with strict TS settings (`tsconfig.json`).
- Follow existing naming patterns:
    - Page folders use lowercase route names with `index.tsx`.
    - Reusable components use `PascalCase` filenames (for example `ArticleCard.tsx`).
    - Variables/functions use `camelCase`; constants can use `UPPER_SNAKE_CASE`.
- Prefer alias imports via `@/` for files under `src/`.
- Write code for humans first: keep methods short, naming explicit, and logic straightforward.
- Avoid over-engineering and deeply nested branches.
- Comments must be professional Chinese comments and should explain intent, constraints, or non-obvious decisions.
- Do not add redundant comments that only repeat code behavior.
- When writing or modifying code, always add necessary Chinese comments for key logic, boundary handling, and important tradeoffs so the code remains easy to maintain.
- Run `npm run lint` before opening a PR.

## Testing Guidelines
- No automated test framework is configured yet (no Vitest/Jest scripts in `package.json`).
- Use route-based manual checks through `/test` pages for UI verification.
- For behavior changes, include clear manual test steps in PR description (scenario, expected result, screenshots when UI changes).

## Commit & Pull Request Guidelines
- Existing history uses short Chinese summaries (for example `代码重构`, `文章卡片ui设计`). Keep commit messages concise and task-focused.
- Recommended format: `<scope>: <summary>` such as `home: 调整文章卡片布局`.
- PRs should include:
    - change summary and motivation,
    - impacted routes/modules,
    - linked issue/task,
    - before/after screenshots for UI changes,
    - verification notes (`npm run lint`, manual test paths).

## Security & Configuration Tips
- API base URL is currently hardcoded in `src/api/request.ts`; prefer environment-based configuration for non-local deployments.
- Never commit real tokens, credentials, or private endpoints.
# Repository Guidelines

## Project Structure & Module Organization
- `src/` contains all application code.
- `src/pages/` holds route-level pages (for example `src/pages/home`, `src/pages/article-detail`, `src/pages/vocabulary`).
- `src/components/` stores reusable UI (`common/`, `layout/`, `ui/`, `article/`, `vocabulary/`).
- `src/api/` contains Axios-based request wrappers; `src/router/index.tsx` defines route mapping.
- `src/context/` and `src/types/` hold shared state and TypeScript models.
- `public/` stores static assets (icons, audio), and `dist/` is build output.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start Vite dev server for local development.
- `npm run build`: create production bundle in `dist/`.
- `npm run preview`: preview the built app locally.
- `npm run lint`: run ESLint for code quality checks.

## Coding Style & Naming Conventions
- Use TypeScript + React function components; keep code compatible with strict TS settings (`tsconfig.json`).
- Follow existing naming patterns:
    - Page folders use lowercase route names with `index.tsx`.
    - Reusable components use `PascalCase` filenames (for example `ArticleCard.tsx`).
    - Variables/functions use `camelCase`; constants can use `UPPER_SNAKE_CASE`.
- Prefer alias imports via `@/` for files under `src/`.
- Write code for humans first: keep methods short, naming explicit, and logic straightforward.
- Avoid over-engineering and deeply nested branches.
- Comments must be professional Chinese comments and should explain intent, constraints, or non-obvious decisions.
- Do not add redundant comments that only repeat code behavior.
- When writing or modifying code, always add necessary Chinese comments for key logic, boundary handling, and important tradeoffs so the code remains easy to maintain.
- Run `npm run lint` before opening a PR.

## Testing Guidelines
- No automated test framework is configured yet (no Vitest/Jest scripts in `package.json`).
- Use route-based manual checks through `/test` pages for UI verification.
- For behavior changes, include clear manual test steps in PR description (scenario, expected result, screenshots when UI changes).

## Commit & Pull Request Guidelines
- Existing history uses short Chinese summaries (for example `代码重构`, `文章卡片ui设计`). Keep commit messages concise and task-focused.
- Recommended format: `<scope>: <summary>` such as `home: 调整文章卡片布局`.
- PRs should include:
    - change summary and motivation,
    - impacted routes/modules,
    - linked issue/task,
    - before/after screenshots for UI changes,
    - verification notes (`npm run lint`, manual test paths).

## Security & Configuration Tips
- API base URL is currently hardcoded in `src/api/request.ts`; prefer environment-based configuration for non-local deployments.
- Never commit real tokens, credentials, or private endpoints.
