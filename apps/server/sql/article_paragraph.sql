CREATE TABLE `article_paragraph` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `article_id` bigint unsigned NOT NULL COMMENT '所属文章ID',
  `sort_order` int unsigned NOT NULL DEFAULT '0' COMMENT '段落排序',
  `section_title` varchar(255) DEFAULT NULL COMMENT '小节标题 (可选)',
  `english_text` text NOT NULL COMMENT '英文原文',
  `chinese_text` text COMMENT '中文翻译',
  `paragraph_image` varchar(500) DEFAULT NULL COMMENT '段落图片URL(如有)',
  `audio_url` varchar(500) DEFAULT NULL COMMENT '段落级音频URL (如有)',
  `audio_timestamp` json DEFAULT NULL COMMENT '音频时间戳同步数据 (TimestampSegment[])',
  `metadata` json DEFAULT NULL COMMENT '包含 vocabulary, grammar 等展示性数据',
  `is_deleted` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '是否删除 1-已删 0-未删',
  `gmt_create` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (`id`),
  KEY `idx_article_sort` (`article_id`,`sort_order`),
  CONSTRAINT `fk_article_id` FOREIGN KEY (`article_id`) REFERENCES `article` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='文章段落内容表'