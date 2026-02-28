# echogle_main

## 1. 元信息

- db_name: echogle_main
- 用途: EchoGle 业务主库（文章学习 + 单词本 + 用户行为统计）
- 来源: 本目录下 10 个 DDL 文件（`CREATE TABLE`）
- 最后核对时间: 2026-02-21
- 维护人: 待补充
- 可信度: 中

## 2. 表清单

| table_name | 中文说明 | 主键 | 文档路径 |
| --- | --- | --- | --- |
| article | 文章信息表 | id | `references/article.md` |
| article_category | 文章分类表 | id | `references/article_category.md` |
| article_paragraph | 文章段落内容表 | id | `references/article_paragraph.md` |
| user | 用户基础信息表 | id | `references/user.md` |
| user_article_stat | 用户文章交互状态表 | id | `references/user_article_stat.md` |
| user_wordbook | 用户单词本表 | id | `references/user_wordbook.md` |
| user_vocabulary | 用户单词(卡片)表 | id | `references/user_vocabulary.md` |
| user_learning_daily_stat | 用户学习日统计表 | id | `references/user_learning_daily_stat.md` |
| dict | 词典词条表 | id | `references/dict.md` |
| sys_dict | 系统字典表 | id | `references/sys_dict.md` |

## 3. 关系说明

### 3.1 已在 DDL 中声明的外键（高可信）

- `article_paragraph.article_id` -> `article.id`
- `user_article_stat.article_id` -> `article.id`
- `user_vocabulary.wordbook_id` -> `user_wordbook.id`

### 3.2 依据字段语义推断的关系（中可信，需业务确认）

- `user_wordbook.user_id` -> `user.id`
- `user_vocabulary.user_id` -> `user.id`
- `user_article_stat.user_id` -> `user.id`
- `user_learning_daily_stat.user_id` -> `user.id`
- `article.category_code` -> `article_category.code`
- `user.role_code` 可能关联字典项（优先检查 `sys_dict`）

## 4. 跨表开发约束（编码前默认遵守）

- 逻辑删除字段统一使用 `is_deleted`，查询默认加 `is_deleted = 0`。
- 绝大多数业务表带 `gmt_create`/`gmt_modified`，排序优先 `gmt_modified DESC`。
- 用户维度查询默认带 `user_id` 条件，避免全表扫描与数据串读。
- 单词相关查询区分：
  - `dict`：全局词典主数据
  - `user_wordbook`：用户词本
  - `user_vocabulary`：用户词卡（含掌握状态、笔记）

## 5. 常用查询骨架（可直接改参数）

### 5.1 查询文章详情及段落

```sql
SELECT
  a.id,
  a.title,
  a.category_code,
  a.difficulty_code,
  p.id AS paragraph_id,
  p.sort_order,
  p.english_text,
  p.chinese_text
FROM article a
LEFT JOIN article_paragraph p
  ON p.article_id = a.id
 AND p.is_deleted = 0
WHERE a.id = ?
  AND a.is_deleted = 0;
```

### 5.2 查询用户收藏文章

```sql
SELECT
  uas.user_id,
  uas.article_id,
  uas.read_progress,
  uas.last_read_time
FROM user_article_stat uas
WHERE uas.user_id = ?
  AND uas.is_favorite = 1
  AND uas.is_deleted = 0
ORDER BY uas.last_read_time DESC;
```

### 5.3 查询用户单词本中的未掌握词条

```sql
SELECT
  uv.id,
  uv.term,
  uv.item_type,
  uv.sense,
  uv.note
FROM user_vocabulary uv
WHERE uv.user_id = ?
  AND uv.wordbook_id = ?
  AND uv.is_mastered = 0
  AND uv.is_deleted = 0
ORDER BY uv.gmt_modified DESC;
```

## 6. 待确认项

- `article.difficulty_code` 精确字典来源（`dict` 还是 `sys_dict`）
- `user.role_code` 的合法值全集与来源表
- 是否要求所有 `user_id` 都建立显式外键约束（当前 DDL 多数未声明）
- `dict.query` 的归一化规则在应用层还是 DB 层保证

## 7. 最小核对 SQL

```sql
SHOW TABLES;
```

```sql
SHOW CREATE TABLE article;
SHOW CREATE TABLE user;
SHOW CREATE TABLE user_vocabulary;
```

```sql
SELECT COUNT(*) FROM article WHERE is_deleted = 0;
SELECT COUNT(*) FROM user WHERE is_deleted = 0;
SELECT COUNT(*) FROM user_vocabulary WHERE is_deleted = 0;
```

