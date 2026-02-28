package com.echogle.server.vo;

import lombok.Data;

/**
 * 单词本列表项
 */
@Data
public class WordBookVO {

    /**
     * 单词本 ID
     */
    private Long id;

    /**
     * 单词本名称
     */
    private String name;

    /**
     * 单词本描述
     */
    private String description;

    /**
     * 是否默认单词本
     */
    private Boolean isDefault;

    /**
     * 单词本词条总数
     */
    private Integer totalCount;
}
