CREATE TABLE `sys_dict` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID，强制使用 bigint unsigned，对应 Java 的 Long 类型',
  `type` varchar(100) NOT NULL COMMENT '字典类型标识，如 ARTICLE_DIFFICULTY',
  `dict_key` varchar(100) NOT NULL COMMENT '业务逻辑使用的唯一标识值，如 beginner',
  `dict_value` varchar(100) NOT NULL COMMENT '前端展示给用户看的值，如：初级',
  `sort_order` int unsigned DEFAULT '0' COMMENT '显示顺序，数值越小越靠前',
  `is_deleted` tinyint unsigned DEFAULT '0' COMMENT '逻辑删除标识 (0: 未删除, 1: 已删除)，阿里规范建议使用 tinyint',
  `gmt_create` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间，由数据库自动维护',
  `gmt_modified` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '记录最后修改时间，由数据库自动维护',
  PRIMARY KEY (`id`),
  KEY `idx_type_key` (`type`,`dict_key`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='系统字典表'