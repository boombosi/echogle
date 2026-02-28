package com.echogle.server.vo;

import lombok.Data;

import java.util.List;

@Data
public class ArticleDetailVO {
    private Long id;
    private String title;
    private String author;
    private String description;
    private String categoryCode;
    private String difficultyCode;
    private Integer readTimeMinutes;
    private String sourceUrl;
    List<ArticleParagraphVO> paragraphs;
}
