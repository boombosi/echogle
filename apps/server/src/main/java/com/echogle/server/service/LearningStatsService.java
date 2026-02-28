package com.echogle.server.service;

import com.echogle.server.dto.LearningEventReportDTO;
import com.echogle.server.vo.LearningStatsOverviewVO;

public interface LearningStatsService {

    /**
     * 获取学习统计总览。
     */
    LearningStatsOverviewVO overview();

    /**
     * 上报学习时长事件。
     */
    void reportEvent(LearningEventReportDTO learningEventReportDTO);
}
