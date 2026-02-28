package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.echogle.server.bo.LearningDailyDurationBO;
import com.echogle.server.common.UserContext;
import com.echogle.server.dto.LearningEventReportDTO;
import com.echogle.server.entity.UserArticleStatDO;
import com.echogle.server.entity.UserVocabularyDO;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.enums.LearningSourceTypeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.mapper.UserArticleStatMapper;
import com.echogle.server.mapper.UserLearningDailyStatMapper;
import com.echogle.server.mapper.UserVocabularyMapper;
import com.echogle.server.service.LearningStatsService;
import com.echogle.server.vo.LearningStatsDailyVO;
import com.echogle.server.vo.LearningStatsOverviewVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 学习统计服务实现。
 */
@Service
@RequiredArgsConstructor
public class LearningStatsServiceImpl implements LearningStatsService {

    private static final int DEFAULT_NOT_DELETED = 0;
    private static final int READ_PROGRESS_COMPLETED = 100;
    private static final int LAST_DAYS = 7;
    private static final ZoneId SHANGHAI_ZONE_ID = ZoneId.of("Asia/Shanghai");

    private final UserLearningDailyStatMapper userLearningDailyStatMapper;
    private final UserVocabularyMapper userVocabularyMapper;
    private final UserArticleStatMapper userArticleStatMapper;

    @Override
    public LearningStatsOverviewVO overview() {
        Long userId = getCurrentUserId();
        LocalDate today = LocalDate.now(SHANGHAI_ZONE_ID);
        LocalDate startDate = today.minusDays(LAST_DAYS - 1L);

        Long totalDurationSeconds = nullToZero(userLearningDailyStatMapper.sumTotalDurationSeconds(userId));
        List<LearningDailyDurationBO> dailyDurationList = userLearningDailyStatMapper.listDailyDuration(userId, startDate, today);
        Map<LocalDate, Long> dailyDurationMap = toDailyDurationMap(dailyDurationList);

        long recent7DaysTotalSeconds = 0L;
        List<LearningStatsDailyVO> recent7Days = new java.util.ArrayList<>(LAST_DAYS);
        for (int i = 0; i < LAST_DAYS; i++) {
            LocalDate statDate = startDate.plusDays(i);
            long daySeconds = dailyDurationMap.getOrDefault(statDate, 0L);
            recent7DaysTotalSeconds += daySeconds;

            LearningStatsDailyVO dailyVO = new LearningStatsDailyVO();
            dailyVO.setStatDate(statDate);
            dailyVO.setDayLabel(toDayLabel(statDate.getDayOfWeek()));
            dailyVO.setLearningMinutes(secondsToMinutes(daySeconds));
            dailyVO.setIsToday(statDate.equals(today));
            recent7Days.add(dailyVO);
        }

        Long masteredWords = userVocabularyMapper.selectCount(
                new LambdaQueryWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getIsMastered, true)
                        .eq(UserVocabularyDO::getDeleted, DEFAULT_NOT_DELETED)
        );

        Long completedArticles = userArticleStatMapper.selectCount(
                new LambdaQueryWrapper<UserArticleStatDO>()
                        .eq(UserArticleStatDO::getUserId, userId)
                        .eq(UserArticleStatDO::getReadProgress, READ_PROGRESS_COMPLETED)
                        .eq(UserArticleStatDO::getDeleted, DEFAULT_NOT_DELETED)
        );

        LearningStatsOverviewVO overviewVO = new LearningStatsOverviewVO();
        overviewVO.setTotalLearningMinutes(secondsToMinutes(totalDurationSeconds));
        overviewVO.setTotalMasteredWords(safeLongToInt(masteredWords));
        overviewVO.setTotalCompletedArticles(safeLongToInt(completedArticles));
        overviewVO.setRecent7DaysTotalMinutes(secondsToMinutes(recent7DaysTotalSeconds));
        overviewVO.setRecent7Days(recent7Days);
        return overviewVO;
    }

    @Override
    public void reportEvent(LearningEventReportDTO learningEventReportDTO) {
        Long userId = getCurrentUserId();
        LocalDate today = LocalDate.now(SHANGHAI_ZONE_ID);
        LearningSourceTypeEnum sourceType = LearningSourceTypeEnum.fromCode(learningEventReportDTO.getSourceType());

        Integer articleDurationSeconds = 0;
        Integer wordbookDurationSeconds = 0;
        if (sourceType == LearningSourceTypeEnum.ARTICLE) {
            articleDurationSeconds = learningEventReportDTO.getDurationSeconds();
        } else if (sourceType == LearningSourceTypeEnum.WORDBOOK) {
            wordbookDurationSeconds = learningEventReportDTO.getDurationSeconds();
        }

        userLearningDailyStatMapper.upsertDuration(userId, today, articleDurationSeconds, wordbookDurationSeconds);
    }

    private Long getCurrentUserId() {
        Long userId = UserContext.getUserId();
        if (userId == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }
        return userId;
    }

    /**
     * 将查询结果转换为按日期索引的映射，便于补齐空日期。
     */
    private Map<LocalDate, Long> toDailyDurationMap(List<LearningDailyDurationBO> dailyDurationList) {
        Map<LocalDate, Long> dailyDurationMap = new HashMap<>();
        for (LearningDailyDurationBO item : dailyDurationList) {
            dailyDurationMap.put(item.getStatDate(), nullToZero(item.getTotalDurationSeconds()));
        }
        return dailyDurationMap;
    }

    private Long nullToZero(Long value) {
        return value == null ? 0L : value;
    }

    private int secondsToMinutes(Long seconds) {
        return secondsToMinutes(seconds == null ? 0L : seconds);
    }

    private int secondsToMinutes(long seconds) {
        return safeLongToInt(seconds / 60);
    }

    private int safeLongToInt(Long value) {
        return safeLongToInt(value == null ? 0L : value);
    }

    private int safeLongToInt(long value) {
        if (value > Integer.MAX_VALUE) {
            return Integer.MAX_VALUE;
        }
        if (value < Integer.MIN_VALUE) {
            return Integer.MIN_VALUE;
        }
        return (int) value;
    }

    private String toDayLabel(DayOfWeek dayOfWeek) {
        return switch (dayOfWeek) {
            case MONDAY -> "周一";
            case TUESDAY -> "周二";
            case WEDNESDAY -> "周三";
            case THURSDAY -> "周四";
            case FRIDAY -> "周五";
            case SATURDAY -> "周六";
            case SUNDAY -> "周日";
        };
    }
}
