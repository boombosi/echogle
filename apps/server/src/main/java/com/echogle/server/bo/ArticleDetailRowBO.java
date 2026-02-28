package com.echogle.server.bo;

import lombok.Data;

/**
 * 文章详情查询的行级中间对象。
 */
@Data
public class ArticleDetailRowBO {
    private String title;
    private String author;
    private String description;
    private String categoryCode;
    private String difficultyCode;
    private Integer readTimeMinutes;
    private String sourceUrl;
    private Long id;
    private Integer sortOrder;
    private String englishText;
    private String chineseText;
    private String audioUrl;
    private String audioTimestamp;
    private String sectionTitle;
    private ArticleMetadata metadata;
}
