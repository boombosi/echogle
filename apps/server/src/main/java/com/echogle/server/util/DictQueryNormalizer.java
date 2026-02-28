package com.echogle.server.util;

import org.springframework.util.StringUtils;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * 词典查询词归一化工具。
 */
public final class DictQueryNormalizer {

    private static final Pattern INVALID_CHARS_PATTERN = Pattern.compile("[^\\p{L}\\p{N}\\s\\-']");
    private static final Pattern MULTI_WHITESPACE_PATTERN = Pattern.compile("\\s+");

    private DictQueryNormalizer() {
    }

    /**
     * 温和归一化：
     * 1. NFKC 标准化；
     * 2. trim + 小写；
     * 3. 非字母/数字/空格/-/' 替换为空格；
     * 4. 连续空白压缩为单空格；
     * 5. 最后再 trim。
     */
    public static String normalize(String rawQuery) {
        if (!StringUtils.hasText(rawQuery)) {
            return "";
        }

        String normalized = Normalizer.normalize(rawQuery, Normalizer.Form.NFKC)
                .trim()
                .toLowerCase(Locale.ROOT);
        normalized = INVALID_CHARS_PATTERN.matcher(normalized).replaceAll(" ");
        normalized = MULTI_WHITESPACE_PATTERN.matcher(normalized).replaceAll(" ").trim();
        return normalized;
    }
}
