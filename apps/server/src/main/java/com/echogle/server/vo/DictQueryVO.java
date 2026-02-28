package com.echogle.server.vo;

import com.echogle.server.bo.SenseBO;
import com.echogle.server.bo.WordFormBO;
import lombok.Data;

import java.util.List;

/**
 * 词典查询统一响应模型。
 */
@Data
public class DictQueryVO {

    /**
     * 归一化后的查询词。
     */
    private String query;

    /**
     * 词条类型：word / phrase。
     */
    private String itemType;

    /**
     * 是否有词典结果。
     */
    private Boolean hasResult;

    /**
     * 音标和发音信息，短语固定不返回。
     */
    private Phonetics phonetics;

    /**
     * 释义列表，单词和短语共用同一结构。
     */
    private List<SenseBO> senses;

    /**
     * 词形变化，仅单词可能返回。
     */
    private List<WordFormBO> wordForms;

    @Data
    public static class Phonetics {
        private Phonetic uk;
        private Phonetic us;
    }

    @Data
    public static class Phonetic {
        /**
         * 音标文本。
         */
        private String symbol;

        /**
         * 发音地址。
         */
        private String audioUrl;
    }
}
