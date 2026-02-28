package com.echogle.server.vo;

import lombok.Data;

import java.time.LocalDate;

/**
 * 学习数据-每日统计。
 */
@Data
public class LearningStatsDailyVO {

    /**
     * 统计日期。
     */
    private LocalDate statDate;

    /**
     * 星期文案（周一、周二...）。
     */
    private String dayLabel;

    /**
     * 当日学习分钟数。
     */
    private Integer learningMinutes;

    /**
     * 是否今天。
     */
    private Boolean isToday;
}
