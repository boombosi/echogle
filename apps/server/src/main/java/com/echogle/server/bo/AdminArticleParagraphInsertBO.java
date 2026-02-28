package com.echogle.server.bo;

import lombok.Data;

/**
 * 段落批量入库参数。
 */
@Data
public class AdminArticleParagraphInsertBO {
    private Long articleId;
    private Integer sortOrder;
    private String sectionTitle;
    private String englishText;
    private String chineseText;
    private String audioUrl;
    /**
     * 仅用于入库的 metadata JSON（snake_case）。
     */
    private String metadataJson;
}

