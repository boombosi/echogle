package com.echogle.server.vo;

import com.echogle.server.bo.SenseBO;
import lombok.Data;

import java.util.List;

/**
 * 单词本词汇项
 */
@Data
public class UserVocabularyVO {

    /**
     * 词汇 ID
     */
    private Long id;

    /**
     * 单词/短语文本
     */
    private String text;

    /**
     * 词条类型：word / phrase
     */
    private String itemType;

    /**
     * 音标
     */
    private String ukPhonetic;
    private String usPhonetic;
    private String ukAudioUrl;
    private String usAudioUrl;

    /**
     * 释义列表
     */
    private List<SenseBO> senses;

    /**
     * 是否已掌握
     */
    private Boolean isMastered;

    /**
     * 用户笔记
     */
    private String note;


}
