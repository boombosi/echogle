package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.echogle.server.bo.SenseBO;
import com.echogle.server.bo.WordBookWordCountBO;
import com.echogle.server.entity.UserVocabularyDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface UserVocabularyMapper extends BaseMapper<UserVocabularyDO> {

    /**
     * 按用户维度聚合每个单词本的词条数量。
     */
    @Select("SELECT wordbook_id AS wordbookId, COUNT(1) AS totalCount " +
            "FROM user_vocabulary " +
            "WHERE user_id = #{userId} AND is_deleted = 0 " +
            "GROUP BY wordbook_id")
    List<WordBookWordCountBO> countWordBookTotals(@Param("userId") Long userId);

    /**
     * 统计指定单词本的词条数量
     */
    @Select("SELECT COUNT(1) FROM user_vocabulary " +
            "WHERE user_id = #{userId} AND wordbook_id = #{wordbookId} AND is_deleted = 0")
    Long countByWordBook(@Param("userId") Long userId, @Param("wordbookId") Long wordbookId);

    /**
     * 查询当前用户在指定单词本中已逻辑删除的同词条记录。
     */
    @Select("SELECT id FROM user_vocabulary " +
            "WHERE user_id = #{userId} AND wordbook_id = #{wordbookId} " +
            "AND term = #{term} AND is_deleted = 1 LIMIT 1")
    UserVocabularyDO selectDeletedByTerm(
            @Param("userId") Long userId,
            @Param("wordbookId") Long wordbookId,
            @Param("term") String term
    );

    /**
     * 恢复逻辑删除词条，并用本次新增请求覆盖核心字段。
     */
    @Update("UPDATE user_vocabulary " +
            "SET item_type = #{itemType}, " +
            "uk_phonetic = #{ukPhonetic}, " +
            "us_phonetic = #{usPhonetic}, " +
            "uk_audio_url = #{ukAudioUrl}, " +
            "us_audio_url = #{usAudioUrl}, " +
            "sense = #{senses, typeHandler=com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler}, " +
            "note = #{note}, " +
            "is_mastered = 0, " +
            "is_deleted = 0 " +
            "WHERE id = #{id} AND is_deleted = 1")
    int restoreDeletedWord(
            @Param("id") Long id,
            @Param("itemType") Integer itemType,
            @Param("ukPhonetic") String ukPhonetic,
            @Param("usPhonetic") String usPhonetic,
            @Param("ukAudioUrl") String ukAudioUrl,
            @Param("usAudioUrl") String usAudioUrl,
            @Param("senses") List<SenseBO> senses,
            @Param("note") String note
    );
}
