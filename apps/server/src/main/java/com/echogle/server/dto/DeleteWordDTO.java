package com.echogle.server.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 从单词本删除词汇请求参数。
 */
@Data
public class DeleteWordDTO {

    /**
     * 词汇 ID。
     */
    @NotNull(message = "vocabularyId 不能为空")
    private Long vocabularyId;
}
