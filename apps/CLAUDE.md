# Repository Guidelines

## 语言与工具要求
- 所有沟通、说明、注释与文档默认使用中文。
- 在生成代码或库文档时，始终使用 Context7 MCP 获取并核对官方资料。

## 项目结构与模块组织
- 根目录是多项目工作区，包含两个子项目：`server`（Spring Boot, Java 17）与 `web`（Vite + React + TypeScript）。
- 后端代码位于 `server/src/main/java/com/echogle/server`，配置与资源位于 `server/src/main/resources`，测试位于 `server/src/test/java`。
- 前端代码位于 `web/src`：页面在 `web/src/pages`，复用组件在 `web/src/components`，接口封装在 `web/src/api`，路由在 `web/src/router`。
- `web/src/pages/test/**` 用于原型验证；非明确需求不要混入正式业务逻辑。

## 构建、测试与开发命令
- 后端启动：`cd server && mvn spring-boot:run`
- 后端测试：`cd server && mvn test`
- 后端打包：`cd server && mvn clean install`
- 前端安装依赖：`cd web && npm install`
- 前端开发：`cd web && npm run dev`
- 前端构建：`cd web && npm run build`
- 前端检查：`cd web && npm run lint`

## 代码风格与命名约定
- 统一使用 UTF-8（建议无 BOM），避免提交乱码文件。
- Java 使用 4 空格缩进；包名小写；类名遵循 `*Controller`、`*Service`、`*ServiceImpl`、`*Mapper`、`*DTO`、`*VO`。
- React/TS 组件文件使用 `PascalCase`（如 `ArticleCard.tsx`），变量与函数使用 `camelCase`，页面目录保持小写路由风格。
- 编写代码时必须添加规范、清晰、简洁的中文注释，重点解释业务意图、关键逻辑与边界条件。
- 不进行没有意义的防御性编程；对后端返回字段仅做有意义的业务校验。

## 测试与提交流程
- 后端基于 `spring-boot-starter-test`（JUnit 5）；新增服务或接口时应补充对应 `*Test`。
- 前端当前未配置自动化测试脚本；功能改动需在 PR 中记录手工验证路径与结果。
- 提交前至少执行与改动相关的 lint/测试命令。
- 历史提交以简短中文为主；建议格式：`scope: 变更摘要`，例如 `web-wordbook: 调整分页与筛选交互`。
- PR 需包含：变更目的、影响模块、验证方式（命令或手测步骤）；UI 改动附前后截图，接口改动附请求/响应示例。

## 安全与配置建议
- 不要提交真实密钥、令牌或生产凭据。
- 前后端环境差异通过配置注入处理（如 API Base URL），避免硬编码到业务代码。