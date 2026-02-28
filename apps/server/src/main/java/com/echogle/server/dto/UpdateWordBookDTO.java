package com.echogle.server.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * 更新单词本请求参数。
 */
@Data
public class UpdateWordBookDTO {

    /**
     * 单词本 ID。
     */
    @NotNull(message = "wordBookId 不能为空")
    private Long wordBookId;

    /**
     * 单词本名称。
     */
    @NotBlank(message = "name 不能为空")
    @Size(max = 100, message = "name 长度不能超过 100")
    private String name;

    /**
     * 单词本描述，传 null 表示清空。
     */
    @Size(max = 255, message = "description 长度不能超过 255")
    private String description;
}
