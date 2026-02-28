package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.dto.LearningEventReportDTO;
import com.echogle.server.service.LearningStatsService;
import com.echogle.server.vo.LearningStatsOverviewVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 学习统计接口。
 */
@RestController
@RequestMapping("/learning-stats")
@RequiredArgsConstructor
public class LearningStatsController {

    private final LearningStatsService learningStatsService;

    @GetMapping("/overview")
    public ApiResponse<LearningStatsOverviewVO> overview() {
        return ApiResponse.success(learningStatsService.overview());
    }

    @PostMapping("/events/report")
    public ApiResponse<Void> reportEvent(@Valid @RequestBody LearningEventReportDTO learningEventReportDTO) {
        learningStatsService.reportEvent(learningEventReportDTO);
        return ApiResponse.success();
    }
}
