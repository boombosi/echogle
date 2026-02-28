package com.echogle.server.bo;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

/**
 * 文章段落 metadata 结构。
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ArticleMetadata {

    /**
     * 兼容 camelCase 与 snake_case 命名。
     */
    @JsonAlias("lexical_items")
    private List<LexicalItem> lexicalItems;

    private List<Grammar> grammar;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class LexicalItem {
        private String id;
        private String term;

        /**
         * 兼容 itemType 与 item_type 命名。
         */
        @JsonAlias("item_type")
        private String itemType; // word | phrase
        private String pos;
        private String trs;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Grammar {
        private String title;
        private String quote;
        private String explanation;
    }
}
