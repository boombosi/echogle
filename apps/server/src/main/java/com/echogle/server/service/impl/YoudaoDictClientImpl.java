package com.echogle.server.service.impl;

import com.echogle.server.config.properties.YoudaoDictProperties;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.service.YoudaoDictClient;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

/**
 * 有道词典 HTTP 调用实现。
 */
@Service
@RequiredArgsConstructor
public class YoudaoDictClientImpl implements YoudaoDictClient {

    @Qualifier("youdaoRestClient")
    private final RestClient youdaoRestClient;
    private final YoudaoDictProperties youdaoDictProperties;

    @Override
    public String queryRaw(String query) {
        try {
            String response = youdaoRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path(youdaoDictProperties.getJsonApiPath())
                            .queryParam("q", query)
                            .build())
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (request, responseSpec) -> {
                        throw new BusinessException(ErrorCodeEnum.DICT_UPSTREAM_ERROR);
                    })
                    .body(String.class);

            if (!StringUtils.hasText(response)) {
                throw new BusinessException(ErrorCodeEnum.DICT_UPSTREAM_ERROR);
            }
            return response;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(ErrorCodeEnum.DICT_UPSTREAM_ERROR);
        }
    }
}
