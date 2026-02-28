package com.echogle.server.config;
import com.tencentcloudapi.common.Credential;
import com.tencentcloudapi.common.profile.ClientProfile;
import com.tencentcloudapi.common.profile.HttpProfile;
import com.tencentcloudapi.ses.v20201002.SesClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TencentCloudConfig {

    @Value("${tencentcloud.secretId}")
    private String secretId;

    @Value("${tencentcloud.secretKey}")
    private String secretKey;

    @Value("${tencentcloud.ses.region}")
    private String region;

    @Bean
    public SesClient sesClient() {
        // 1. 认证对象只需初始化一次
        Credential cred = new Credential(secretId, secretKey);

        // 2. 配置 HTTP 选项（可选：设置超时、代理等）
        HttpProfile httpProfile = new HttpProfile();
        httpProfile.setEndpoint("ses.tencentcloudapi.com");
        httpProfile.setConnTimeout(30); // 设置连接超时

        ClientProfile clientProfile = new ClientProfile();
        clientProfile.setHttpProfile(httpProfile);

        // 3. 返回单例客户端
        return new SesClient(cred, region, clientProfile);
    }
}