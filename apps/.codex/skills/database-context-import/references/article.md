CREATE TABLE `article` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL COMMENT '文章标题',
  `author` varchar(255) DEFAULT NULL COMMENT '作者',
  `sourceUrl` varchar(255) DEFAULT NULL COMMENT '来源链接',
  `description` varchar(500) DEFAULT NULL COMMENT '文章简述/摘要',
  `category_code` varchar(100) NOT NULL COMMENT '分类代码',
  `difficulty_code` varchar(100) NOT NULL COMMENT '难易等级代码',
  `read_time_minutes` tinyint unsigned DEFAULT '0' COMMENT '预估阅读时间（分钟）',
  `cover_image` varchar(500) DEFAULT NULL COMMENT '封面图URL（如有）',
  `audio_url` varchar(500) DEFAULT NULL COMMENT '全文音频URL（如有）',
  `status` tinyint unsigned DEFAULT '1' COMMENT '状态 0-下架 1-发布',
  `is_deleted` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '是否删除 1-已删 0-未删',
  `gmt_create` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (`id`),
  KEY `idx_status_category_difficulty` (`is_deleted`,`status`,`category_code`,`difficulty_code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='文章信息表'