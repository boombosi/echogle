CREATE TABLE `user_article_stat` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `article_id` bigint unsigned NOT NULL COMMENT '文章ID',
  `is_favorite` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '是否收藏 1-是 0-否',
  `read_progress` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '阅读进度 0-100',
  `last_read_time` timestamp NULL DEFAULT NULL COMMENT '最后阅读时间',
  `gmt_create` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  `is_deleted` tinyint unsigned DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_article` (`user_id`,`article_id`,`is_deleted`),
  KEY `idx_article_id` (`article_id`),
  KEY `idx_user_article_stat_user_progress_deleted` (`user_id`,`read_progress`,`is_deleted`),
  CONSTRAINT `fk_stats_article_id` FOREIGN KEY (`article_id`) REFERENCES `article` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=414 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户文章交互状态表'