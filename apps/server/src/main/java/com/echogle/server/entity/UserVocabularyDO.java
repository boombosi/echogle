package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.echogle.server.bo.SenseBO;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;


/**
 * 用户单词(卡片)表 user_vocabulary
 */
@Data
@TableName(value = "user_vocabulary", autoResultMap = true)
public class UserVocabularyDO implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 用户ID
     */
    @TableField("user_id")
    private Long userId;

    /**
     * 所属单词本ID
     */
    @TableField("wordbook_id")
    private Long wordbookId;
    /**英音音标*/
    private String ukPhonetic;
    /**
     * 美音音标
     */
    private String usPhonetic;
    /**
     * 英音音频url
     */
    private String ukAudioUrl;
    /**
     * 美音音频url
     */
    private String usAudioUrl;


    /**
     * 单词拼写
     */
    @TableField("term")
    private String term;
    /**
     * 词条类型 1 单词 word 2短语phrase
     */
    @TableField("item_type")
    private Integer itemType;


    /**
     * 中文释义
     */
    @TableField(value = "sense", typeHandler = JacksonTypeHandler.class)
    private List<SenseBO> sense;

    /**
     * 用户自定义笔记
     */
    @TableField("note")
    private String note;

    /**
     * 是否掌握 0-未掌握 1-已掌握
     */
    @TableField("is_mastered")
    private Boolean isMastered;


    /**
     * 逻辑删除
     */
    @TableLogic
    @TableField("is_deleted")
    private Integer deleted;

    @TableField("gmt_create")
    private LocalDateTime gmtCreate;

    @TableField("gmt_modified")
    private LocalDateTime gmtModified;


}
