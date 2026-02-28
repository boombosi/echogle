package com.echogle.server.vo;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ArticleListVO {
    private Long id;
    /**
     * 文章标题
     */
    private String title;
    /**
     * 作者
     */
    private String author;
    /**
     * 文章简介
     */
    private String description;
    /**
     * 文章分类编码
     */
    private String categoryCode;
    /**
     * 文章难度编码
     */
    private String difficultyCode;
    /**
     * 预计阅读时间（分钟）
     */
    private Integer readTimeMinutes;
    /**
     * 阅读进度
     */
    private Integer readProgress;
    /**
     * 上次阅读时间
     */
    private LocalDateTime lastReadTime;
    /**
     * 是否收藏
     */
    private Boolean isFavorite;
}
