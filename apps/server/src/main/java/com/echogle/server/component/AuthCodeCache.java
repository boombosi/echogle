package com.echogle.server.component;

import com.echogle.server.enums.CodeSceneEnum;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.concurrent.TimeUnit;

/**
 * 验证码缓存组件。
 * 使用 email + 场景 作为缓存键，避免注册码和重置密码验证码互相污染。
 */
@Component
public class AuthCodeCache {

    private final SecureRandom random = new SecureRandom();

    /**
     * key: email:type, value: code
     */
    private final Cache<String, String> codeCache = Caffeine.newBuilder()
            .expireAfterWrite(10, TimeUnit.MINUTES)
            .maximumSize(10000)
            .build();

    /**
     * key: email:type, value: send-limit marker
     */
    private final Cache<String, Boolean> limitCache = Caffeine.newBuilder()
            .expireAfterWrite(60, TimeUnit.SECONDS)
            .maximumSize(10000)
            .build();

    public boolean canCache(String email, CodeSceneEnum type) {
        return limitCache.getIfPresent(buildKey(email, type)) == null;
    }

    public void set(String email, CodeSceneEnum type, String code) {
        String key = buildKey(email, type);
        codeCache.put(key, code);
        limitCache.put(key, true);
    }

    public String get(String email, CodeSceneEnum type) {
        return codeCache.getIfPresent(buildKey(email, type));
    }

    public void removeCode(String email, CodeSceneEnum type) {
        codeCache.invalidate(buildKey(email, type));
    }

    public String generateCode() {
        int num = random.nextInt(10000);
        return String.format("%04d", num);
    }

    private String buildKey(String email, CodeSceneEnum type) {
        return email + ":" + type.getCode();
    }
}
