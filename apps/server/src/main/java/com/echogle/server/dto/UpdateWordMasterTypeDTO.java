package com.echogle.server.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 单词掌握状态更新参数。
 */
@Data
public class UpdateWordMasterTypeDTO {

    /**
     * 词条 ID。
     */
    @NotNull(message = "vocabularyId 不能为空")
    private Long vocabularyId;

    /**
     * 掌握状态：mastered / unmastered。
     */
    @NotBlank(message = "masteryStatus 不能为空")
    private String masteryStatus;
}
