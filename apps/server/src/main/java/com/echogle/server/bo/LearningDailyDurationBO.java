package com.echogle.server.bo;

import lombok.Data;

import java.time.LocalDate;

/**
 * 学习日时长聚合结果。
 */
@Data
public class LearningDailyDurationBO {

    /**
     * 统计日期。
     */
    private LocalDate statDate;

    /**
     * 当日学习时长（秒）。
     */
    private Long totalDurationSeconds;
}
