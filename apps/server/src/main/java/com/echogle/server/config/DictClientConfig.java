package com.echogle.server.config;

import com.echogle.server.config.properties.YoudaoDictProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * 词典上游 HTTP 客户端配置。
 */
@Configuration
@EnableConfigurationProperties(YoudaoDictProperties.class)
public class DictClientConfig {

    @Bean("youdaoRestClient")
    public RestClient youdaoRestClient(YoudaoDictProperties properties) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(properties.getConnectTimeoutMs());
        factory.setReadTimeout(properties.getReadTimeoutMs());

        return RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .requestFactory(factory)
                .build();
    }
}
