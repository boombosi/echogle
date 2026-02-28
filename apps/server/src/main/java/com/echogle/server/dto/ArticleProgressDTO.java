package com.echogle.server.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 文章阅读进度上报参数。
 */
@Data
public class ArticleProgressDTO {

    /**
     * 本次上报的阅读进度候选值，范围 0~100。
     * 实际落库时会与历史值取最大值。
     */
    @NotNull(message = "progress 不能为空")
    @Min(value = 0, message = "progress 不能小于 0")
    @Max(value = 100, message = "progress 不能大于 100")
    private Integer progress;

    /**
     * 最近阅读时间，每次上报都会刷新。
     */
    @NotNull(message = "lastReadTime 不能为空")
    private LocalDateTime lastReadTime;
}
