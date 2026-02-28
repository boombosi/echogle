package com.echogle.server.util;

import java.util.Locale;

public class EmailUtil {
    /**
     * 去掉邮箱前后空格
     * 转成小写（统一格式）
     * @param email
     * @return
     */
    public static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

}
