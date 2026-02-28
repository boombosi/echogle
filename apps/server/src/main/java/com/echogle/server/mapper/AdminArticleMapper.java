package com.echogle.server.mapper;

import com.echogle.server.bo.AdminArticleParagraphInsertBO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AdminArticleMapper {
    Integer countActiveParagraphByArticleId(@Param("articleId") Long articleId);

    Integer countParagraphWithNonEmptyAudioTimestampByArticleId(@Param("articleId") Long articleId);

    Integer countParagraphWithNonEmptyAudioTimestampByArticleIdAndSortOrder(
            @Param("articleId") Long articleId,
            @Param("sortOrder") Integer sortOrder
    );

    int updateAudioTimestampAndAutoFillAudioUrlByArticleIdAndSortOrder(
            @Param("articleId") Long articleId,
            @Param("sortOrder") Integer sortOrder,
            @Param("audioTimestampJson") String audioTimestampJson,
            @Param("audioUrl") String audioUrl
    );

    String selectEnglishTextByArticleIdAndSortOrder(
            @Param("articleId") Long articleId,
            @Param("sortOrder") Integer sortOrder
    );

    int batchInsertParagraphs(@Param("rows") List<AdminArticleParagraphInsertBO> rows);
}
