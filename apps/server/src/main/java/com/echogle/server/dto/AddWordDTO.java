package com.echogle.server.dto;

import com.echogle.server.bo.SenseBO;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class AddWordDTO {
    /**
     * 添加到的单词本 id。
     */
    @NotNull(message = "单词本不能为空")
    private Long wordBookId;

    /**
     * 单词/短语。
     */
    @NotBlank(message = "添加的词汇不能为空")
    private String term;

    /**
     * 词汇类型：1-单词，2-短语。
     */
    @NotNull(message = "词汇类型不能为空")
    private Integer itemType;

    private String usPhonetic;
    private String ukPhonetic;
    private String usAudioUrl;
    private String ukAudioUrl;

    /**
     * 词典释义列表，可为空；为空时由上下文兜底。
     */
    private List<SenseBO> senses;

    /**
     * 上下文词性（词典释义缺失时兜底）。
     */
    private String contextPos;

    /**
     * 上下文释义（词典释义缺失时兜底）。
     */
    private String contextTrs;

    @Size(max = 1000, message = "笔记长度不能超过 1000")
    private String note;
}
