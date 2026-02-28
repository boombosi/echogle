package com.echogle.server.config.properties;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * 日志复现能力相关配置。
 */
@Data
@Component
@ConfigurationProperties(prefix = "echogle.logging")
public class EchogleLoggingProperties {

    /**
     * 是否开启错误场景复现日志。
     */
    private boolean replayEnabled = true;

    /**
     * 请求体日志最大长度，超过后截断。
     */
    private int bodyMaxLength = 4096;

    /**
     * 响应体日志最大长度，超过后截断。
     */
    private int responseMaxLength = 4096;

    /**
     * 透传链路标识的响应头名称。
     */
    private String headerTraceIdName = "X-Trace-Id";

    /**
     * 不参与复现日志的路径模式。
     */
    private List<String> excludePaths = new ArrayList<>();
}
