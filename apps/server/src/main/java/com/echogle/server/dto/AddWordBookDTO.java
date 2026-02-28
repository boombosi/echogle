package com.echogle.server.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * 创建单词本请求
 */
@Data
public class AddWordBookDTO {

    /**
     * 单词本名称
     */
    @NotBlank(message = "单词本名称不能为空")
    @Size(max = 100, message = "单词本名称长度不能超过 100")
    private String name;

    /**
     * 单词本描述
     */
    @Size(max = 255, message = "单词本描述长度不能超过 255")
    private String description;
}
