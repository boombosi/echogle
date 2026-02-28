package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.echogle.server.entity.UserArticleStatDO;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Mapper;

import java.time.LocalDateTime;

@Mapper
public interface UserArticleStatMapper extends BaseMapper<UserArticleStatDO> {

    /**
     * 上报文章阅读进度：进度只增不减，最近阅读时间总是更新。
     */
    int upsertReadProgress(
            @Param("userId") Long userId,
            @Param("articleId") Long articleId,
            @Param("progress") Integer progress,
            @Param("lastReadTime") LocalDateTime lastReadTime
    );
    int upsertFavorite(
            @Param("userId") Long userId,
            @Param("articleId") Long articleId
    );
}
