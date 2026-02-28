package com.echogle.server.vo;

import lombok.Data;

import java.util.List;

/**
 * 学习数据总览。
 */
@Data
public class LearningStatsOverviewVO {

    /**
     * 累计学习分钟数。
     */
    private Integer totalLearningMinutes;

    /**
     * 累计掌握单词数。
     */
    private Integer totalMasteredWords;

    /**
     * 累计完成阅读文章数。
     */
    private Integer totalCompletedArticles;

    /**
     * 最近7天学习分钟总和。
     */
    private Integer recent7DaysTotalMinutes;

    /**
     * 最近7天每日学习数据。
     */
    private List<LearningStatsDailyVO> recent7Days;
}
