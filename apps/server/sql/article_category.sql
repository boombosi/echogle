CREATE TABLE `article_category` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(100) NOT NULL COMMENT '分类名称，如：科技、职场',
  `code` varchar(100) NOT NULL COMMENT '分类编码(唯一标识)，用于前后端逻辑交互，如：TECHNOLOGY',
  `parent_id` bigint unsigned DEFAULT '0' COMMENT '父分类ID，0表示顶级分类',
  `sort_order` int unsigned DEFAULT '0' COMMENT '排序权重，数值越小越靠前',
  `is_deleted` tinyint unsigned DEFAULT '0' COMMENT '逻辑删除标识 (0: 未删除, 1: 已删除)',
  `gmt_create` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`) COMMENT '分类编码唯一索引',
  KEY `idx_parent_id` (`parent_id`) COMMENT '父分类ID普通索引'
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='文章分类表'