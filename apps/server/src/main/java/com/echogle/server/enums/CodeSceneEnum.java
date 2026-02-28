package com.echogle.server.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Arrays;
import java.util.Locale;

@Getter
@AllArgsConstructor
public enum CodeSceneEnum {

    REGISTER("register","注册验证"),
    RESET_PASSWORD("reset-password","重置密码验证");
    private final String code;
    private final String description;

    public static CodeSceneEnum fromCode(String code) {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("验证码场景不能为空");
        }

        // 统一标准化输入，避免前端大小写或空格导致场景解析失败。
        String normalizedCode = code.trim().toLowerCase(Locale.ROOT);
        return Arrays.stream(values()).filter(e -> e.getCode().equals(normalizedCode)).findFirst().orElseThrow(
                () -> new IllegalArgumentException("非法的验证码场景")
        );
    }
}
