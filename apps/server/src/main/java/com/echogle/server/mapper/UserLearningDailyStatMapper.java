package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.echogle.server.bo.LearningDailyDurationBO;
import com.echogle.server.entity.UserLearningDailyStatDO;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface UserLearningDailyStatMapper extends BaseMapper<UserLearningDailyStatDO> {

    /**
     * 按用户+日期做时长累加。
     */
    @Insert("""
            INSERT INTO user_learning_daily_stat
              (user_id, stat_date, article_duration_seconds, wordbook_duration_seconds, is_deleted, gmt_create, gmt_modified)
            VALUES
              (#{userId}, #{statDate}, #{articleDurationSeconds}, #{wordbookDurationSeconds}, 0, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
              article_duration_seconds = article_duration_seconds + #{articleDurationSeconds},
              wordbook_duration_seconds = wordbook_duration_seconds + #{wordbookDurationSeconds},
              gmt_modified = NOW()
            """)
    int upsertDuration(
            @Param("userId") Long userId,
            @Param("statDate") LocalDate statDate,
            @Param("articleDurationSeconds") Integer articleDurationSeconds,
            @Param("wordbookDurationSeconds") Integer wordbookDurationSeconds
    );

    /**
     * 查询用户累计学习时长（秒）。
     */
    @Select("""
            SELECT COALESCE(SUM(article_duration_seconds + wordbook_duration_seconds), 0)
            FROM user_learning_daily_stat
            WHERE user_id = #{userId} AND is_deleted = 0
            """)
    Long sumTotalDurationSeconds(@Param("userId") Long userId);

    /**
     * 查询区间内每日学习时长（秒）。
     */
    @Select("""
            SELECT
              stat_date AS statDate,
              (article_duration_seconds + wordbook_duration_seconds) AS totalDurationSeconds
            FROM user_learning_daily_stat
            WHERE user_id = #{userId}
              AND is_deleted = 0
              AND stat_date BETWEEN #{startDate} AND #{endDate}
            ORDER BY stat_date ASC
            """)
    List<LearningDailyDurationBO> listDailyDuration(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
