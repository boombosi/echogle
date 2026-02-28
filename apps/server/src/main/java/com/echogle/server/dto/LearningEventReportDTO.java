package com.echogle.server.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 学习时长上报参数。
 */
@Data
public class LearningEventReportDTO {

    /**
     * 学习来源：article / wordbook。
     */
    @NotBlank(message = "sourceType 不能为空")
    private String sourceType;

    /**
     * 本次上报学习时长（秒）。
     */
    @NotNull(message = "durationSeconds 不能为空")
    @Min(value = 1, message = "durationSeconds 必须大于 0")
    private Integer durationSeconds;
}
