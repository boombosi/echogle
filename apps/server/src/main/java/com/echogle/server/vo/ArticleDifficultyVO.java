package com.echogle.server.vo;

import lombok.Data;

@Data
public class ArticleDifficultyVO {
    /**
     * 难度编码（来源于 sys_dict.dict_key）
     */
    private String code;

    /**
     * 难度名称（来源于 sys_dict.dict_value）
     */
    private String name;
}
