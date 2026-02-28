package com.echogle.server.dto;

import com.echogle.server.common.BasePageQuery;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 单词本词条分页查询参数。
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class GetWordBookWordsDTO extends BasePageQuery {

    /**
     * 掌握状态：mastered / unmastered。
     */
    @NotBlank(message = "masteryStatus 不能为空")
    private String masteryStatus;
}
