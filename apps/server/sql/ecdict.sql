CREATE TABLE `ecdict` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '自增主键',
  `word` varchar(100) NOT NULL COMMENT '单词名称',
  `phonetic` varchar(100) DEFAULT NULL COMMENT '音标，包含英音或美音',
  `definition` text COMMENT '英文释义',
  `translation` text COMMENT '中文释义',
  `pos` varchar(50) DEFAULT NULL COMMENT '词性',
  `collins` tinyint DEFAULT NULL COMMENT '柯林斯星级 (0-5)',
  `oxford` tinyint DEFAULT NULL COMMENT '是否为牛津核心词 (0或1)',
  `tag` varchar(100) DEFAULT NULL COMMENT '标签 (如: zk/中考, gk/高考, cet4/四级)',
  `bnc` int DEFAULT NULL COMMENT '英国国家语料库词频顺序',
  `frq` int DEFAULT NULL COMMENT '当代语料库词频顺序',
  `exchange` varchar(255) DEFAULT NULL COMMENT '时态复数等变换 (如: p:past/d:done)',
  `detail` mediumtext COMMENT '详细释义/例句 (长文本)',
  `audio` varchar(100) DEFAULT NULL COMMENT '音频路径',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_word` (`word`)
) ENGINE=InnoDB AUTO_INCREMENT=770612 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ECDICT英汉词典表'