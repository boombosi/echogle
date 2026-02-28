---
name: database-context-import
description: 将数据库结构与业务语义整理为可复用上下文，供编码前查询与引用。用于需要减少字段猜测和 SQL 幻觉的任务，如后端接口开发、Mapper/DAO 编写、联表查询、字段映射、数据迁移、报表统计与问题排查。
---

# 数据库上下文导入与引用

按以下流程工作，目标是让后续编码严格基于已确认的数据库事实。

## 1. 收集信息

让用户提供以下任一输入来源：

- 数据库 DDL（`CREATE TABLE`）
- 数据库结构截图或导出文档
- 现有 ORM 实体与 Mapper 文件
- 数据字典或字段说明

如果信息不足，明确列出缺失项，不凭空补全字段。

## 2. 固化到 references

先读 `references/database-index.md`，确认是否已有目标数据库文档。

- 若不存在：基于 `references/schema-template.md` 新建 `references/<db-name>.md`
- 若已存在：增量更新并标记变更内容
- 若用户按“每表一个 DDL 文件”维护：额外维护一个总览文件（如 `references/echogle-main.md`），统一沉淀表关系、查询骨架与待确认项

每次更新都写明：

- `来源`（DDL、截图、口述、代码推断）
- `最后核对时间`
- `可信度`（高/中/低）

## 3. 编码前强制引用

在输出任何 SQL、实体、DTO、Mapper、Repository 或接口字段映射前，先引用对应 `references/<db-name>.md` 的表与字段。

必须遵守：

- 只使用已确认字段
- 对未确认字段显式标记“待确认”
- 给出最小核对 SQL（用于用户快速确认）

禁止基于常见命名习惯臆造字段（如默认写 `deleted_at`、`updated_by`）。

## 4. 输出结构

涉及数据库实现时，输出按以下顺序组织：

1. 已确认的表/字段
2. 方案与代码（仅使用已确认信息）
3. 待确认项
4. 一组可直接执行的核对 SQL

## 5. 维护约定

- 多库场景：每个库单独一个 `references/<db-name>.md`
- 改库后优先更新 references，再改代码
- 发现 references 与代码不一致时，先提示风险，再给修复建议
