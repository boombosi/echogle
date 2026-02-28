# Repository Guidelines

## 语言与工具要求
- 所有沟通、说明、注释与文档默认使用中文。
- 在生成代码或库文档时，始终先使用 `Context7 MCP` 获取并核对官方资料。
- 在设计生成ui代码的时候，使用fronted-design skill

## 项目结构与模块组织
- `src/`：前端业务代码根目录。
- `src/pages/`：路由页面目录（如 `admin`、`article-detail`、`articles`、`auth`、`landing`、`word-books` 等）。
- `src/components/`：可复用组件目录（如 `common/`、`layout/`、`ui/`、`article/`）。
- `src/api/`：基于 Axios 的接口封装；`src/router/index.tsx` 负责路由映射。
- `src/context/` 与 `src/types/`：共享状态与类型定义。
- `public/`：静态资源；`dist/`：构建产物。
- 未经明确需求，不要检查或修改 `src/pages/test/**` 下的代码。

## 构建、检查与开发命令
- `npm install`：安装依赖。
- `npm run dev`：启动本地开发服务（Vite）。
- `npm run build`：构建生产包到 `dist/`。
- `npm run preview`：本地预览构建结果。
- `npm run lint`：执行 ESLint 代码检查。

## 代码风格与命名约定
- 使用 TypeScript + React 函数组件，保持与 `tsconfig.json` 的严格模式兼容。
- 页面目录使用小写路由风格，页面入口通常为 `index.tsx`。
- 复用组件文件名使用 `PascalCase`（如 `ArticleCard.tsx`）。
- 变量与函数使用 `camelCase`，常量可使用 `UPPER_SNAKE_CASE`。
- 优先使用 `@/` 别名导入 `src/` 下模块。
- 代码应简洁可读，避免过度设计与过深分支。
- 注释必须是专业、简洁的中文注释，重点说明业务意图、关键逻辑、边界条件与必要取舍。
- 不添加仅复述代码表面的冗余注释。
- 文件编码统一使用 UTF-8（建议无 BOM），禁止提交 ANSI/GBK/UTF-16 文件。
- 使用脚本或命令批量改写文件时，必须显式确保 UTF-8 输出，避免乱码。

## 测试与验证要求
- 当前未配置自动化测试框架（`package.json` 无 Vitest/Jest 脚本）。
- 功能改动后需进行手工验证，并在 PR 中写明验证路径、步骤与预期结果。
- 提交前至少执行一次与改动相关的检查命令（通常为 `npm run lint`）。

## 提交与 PR 规范
- 历史提交以简短中文摘要为主，提交信息应聚焦任务。
- 推荐格式：`<scope>: <summary>`，例如 `home: 调整文章卡片布局`。
- PR 建议包含以下内容：
  - 变更目的与主要内容。
  - 影响的页面/模块。
  - 关联任务或 Issue。
  - UI 变更的前后截图。
  - 验证记录（命令与手工验证路径）。

## 安全与配置建议
- 不要提交真实密钥、令牌、账号或私有地址等敏感信息。
- `src/api/request.ts` 当前存在基础地址硬编码，非本地环境建议改为环境变量注入。
