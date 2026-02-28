package com.echogle.server.enums;

import com.echogle.server.exception.BusinessException;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.util.StringUtils;

/**
 * 学习时长来源枚举。
 */
@Getter
@AllArgsConstructor
public enum LearningSourceTypeEnum {
    ARTICLE("article"),
    WORDBOOK("wordbook");

    private final String code;

    public static LearningSourceTypeEnum fromCode(String code) {
        if (!StringUtils.hasText(code)) {
            throw new BusinessException(ErrorCodeEnum.LEARNING_SOURCE_TYPE_INVALID);
        }
        for (LearningSourceTypeEnum value : values()) {
            if (value.code.equals(code)) {
                return value;
            }
        }
        throw new BusinessException(ErrorCodeEnum.LEARNING_SOURCE_TYPE_INVALID);
    }
}
