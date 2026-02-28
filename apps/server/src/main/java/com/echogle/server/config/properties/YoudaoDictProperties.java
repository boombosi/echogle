package com.echogle.server.config.properties;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 有道词典上游配置。
 */
@Data
@ConfigurationProperties(prefix = "echogle.dict.youdao")
public class YoudaoDictProperties {

    /**
     * 上游基础地址。
     */
    private String baseUrl = "https://dict.youdao.com";

    /**
     * 查询路径。
     */
    private String jsonApiPath = "/jsonapi";

    /**
     * 发音地址前缀。
     */
    private String voiceBaseUrl = "https://dict.youdao.com/dictvoice?audio=";

    /**
     * 连接超时毫秒。
     */
    private Integer connectTimeoutMs = 2000;

    /**
     * 读取超时毫秒。
     */
    private Integer readTimeoutMs = 4000;
}
