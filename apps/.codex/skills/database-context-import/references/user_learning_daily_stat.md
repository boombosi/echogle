CREATE TABLE `user_learning_daily_stat` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `stat_date` date NOT NULL COMMENT '统计日期（Asia/Shanghai）',
  `article_duration_seconds` int unsigned NOT NULL DEFAULT '0' COMMENT '文章学习时长（秒）',
  `wordbook_duration_seconds` int unsigned NOT NULL DEFAULT '0' COMMENT '背词学习时长（秒）',
  `is_deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除 0未删 1已删',
  `gmt_create` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_date_deleted` (`user_id`,`stat_date`,`is_deleted`),
  KEY `idx_user_date` (`user_id`,`stat_date`)
) ENGINE=InnoDB AUTO_INCREMENT=260 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户学习日统计表'