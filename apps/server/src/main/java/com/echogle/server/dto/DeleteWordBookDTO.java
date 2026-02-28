package com.echogle.server.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 删除单词本请求参数。
 */
@Data
public class DeleteWordBookDTO {

    /**
     * 单词本 ID。
     */
    @NotNull(message = "wordBookId 不能为空")
    private Long wordBookId;
}
