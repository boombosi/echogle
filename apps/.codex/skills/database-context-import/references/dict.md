CREATE TABLE `dict` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `query` varchar(255) NOT NULL COMMENT '归一化查询（唯一），建议：trim + 小写 + 统一空白/标点',
  `type` tinyint unsigned NOT NULL COMMENT '词条类型：1-单词 2-短语',
  `raw_json` json DEFAULT NULL COMMENT '有道完整原始响应（未清洗，便于追溯/重算）',
  `uk_phonetic` varchar(255) DEFAULT NULL COMMENT '英式音标：simple.word[0].ukphone',
  `us_phonetic` varchar(255) DEFAULT NULL COMMENT '美式音标：simple.word[0].usphone',
  `uk_audio_url` varchar(255) DEFAULT NULL COMMENT '英式发音音频URL：simple.word[0].ukspeech',
  `us_audio_url` varchar(255) DEFAULT NULL COMMENT '美式发音音频URL：simple.word[0].usspeech',
  `sense` json DEFAULT NULL COMMENT '释义（仅 type=1 单词）：JSON 数组；元素示例：[{ "pos":"n.", "trs":"义项1；义项2；义项3" }]（trs 为单个字符串，可用分隔符承载多义项）',
  `word_form` json DEFAULT NULL COMMENT '单词变形（仅 type=1 单词）：JSON 数组，元素结构示例：[{ "name":"复数", "value":"apples" }, { "name":"过去式", "value":"..." }]',
  `is_deleted` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '逻辑删除：0-未删 1-已删',
  `gmt_create` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_query` (`query`) COMMENT 'query 唯一',
  KEY `idx_type_time` (`type`,`gmt_create`) COMMENT '按类型+创建时间查询'
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='词典词条（主表：query/type/raw_json + 发音字段 + 释义/变形JSON）'