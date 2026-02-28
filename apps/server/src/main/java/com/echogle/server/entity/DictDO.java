package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import com.echogle.server.bo.SenseBO;
import com.echogle.server.bo.WordFormBO;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 词典主表实体，对应 dict。
 */
@Data
@TableName(value = "dict", autoResultMap = true)
public class DictDO implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 归一化查询词（唯一）。
     */
    @TableField("query")
    private String query;

    /**
     * 词条类型：1-单词，2-短语。
     */
    @TableField("type")
    private Integer type;

    /**
     * 上游原始 JSON。
     */
    @TableField("raw_json")
    private String rawJson;

    /**
     * 英式音标。
     */
    @TableField("uk_phonetic")
    private String ukPhonetic;

    /**
     * 美式音标。
     */
    @TableField("us_phonetic")
    private String usPhonetic;

    /**
     * 英式发音 URL。
     */
    @TableField("uk_audio_url")
    private String ukAudioUrl;

    /**
     * 美式发音 URL。
     */
    @TableField("us_audio_url")
    private String usAudioUrl;

    /**
     * 释义列表（JSON 存储）。
     */
    @TableField(value = "sense", typeHandler = JacksonTypeHandler.class)
    private List<SenseBO> sense;

    /**
     * 词形变化列表（JSON 存储）。
     */
    @TableField(value = "word_form", typeHandler = JacksonTypeHandler.class)
    private List<WordFormBO> wordForm;

    @TableLogic
    @TableField("is_deleted")
    private Integer deleted;

    @TableField(value = "gmt_create", fill = FieldFill.INSERT)
    private LocalDateTime gmtCreate;

    @TableField(value = "gmt_modified", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime gmtModified;
}
