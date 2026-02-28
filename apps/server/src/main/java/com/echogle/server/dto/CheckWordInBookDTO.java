package com.echogle.server.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 检查单词是否在指定单词本中的请求参数
 */
@Data
public class CheckWordInBookDTO {
    @NotNull(message = "单词本ID不能为空")
    private Long wordBookId;

    @NotBlank(message = "查询词汇不能为空")
    private String term;
}
