package com.echogle.server.enums;

import com.echogle.server.exception.BusinessException;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.util.StringUtils;

/**
 * 前端掌握状态与数据库布尔值映射
 */
@Getter
@AllArgsConstructor
public enum WordMasterTypeEnum {

    MASTERED("mastered", true),
    UNMASTERED("unmastered", false);

    private final String code;
    private final boolean mastered;

    public static WordMasterTypeEnum fromCode(String code) {
        if (!StringUtils.hasText(code)) {
            throw new BusinessException(ErrorCodeEnum.WORD_MASTER_TYPE_INVALID);
        }
        for (WordMasterTypeEnum value : values()) {
            if (value.code.equals(code)) {
                return value;
            }
        }
        throw new BusinessException(ErrorCodeEnum.WORD_MASTER_TYPE_INVALID);
    }
}
