package com.echogle.server.bo;

import lombok.Data;

/**
 * 单词本词条统计结果
 */
@Data
public class WordBookWordCountBO {

    /**
     * 单词本 ID
     */
    private Long wordbookId;

    /**
     * 词条总数
     */
    private Long totalCount;
}
