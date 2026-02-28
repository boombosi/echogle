package com.echogle.server.vo;

import com.echogle.server.bo.ArticleMetadata;
import lombok.Data;

@Data
public class ArticleParagraphVO {
    private Integer id;
    private String englishText;
    private String chineseText;
    private String audioUrl;
    private String audioTimestamps;
    private String sectionTitle;
    private ArticleMetadata metadata;
}
