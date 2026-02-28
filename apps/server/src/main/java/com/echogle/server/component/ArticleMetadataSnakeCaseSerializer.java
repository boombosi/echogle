package com.echogle.server.component;

import com.echogle.server.bo.ArticleMetadata;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.json.JsonMapper;
import org.springframework.stereotype.Component;

/**
 * 段落 metadata 专用序列化器：将驼峰字段转为下划线命名后入库。
 */
@Component
public class ArticleMetadataSnakeCaseSerializer {

    private static final ObjectMapper SNAKE_CASE_MAPPER = JsonMapper.builder()
            .propertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE)
            .build();

    public String toSnakeCaseJson(ArticleMetadata metadata) {
        if (metadata == null) {
            return null;
        }
        try {
            return SNAKE_CASE_MAPPER.writeValueAsString(metadata);
        } catch (JsonProcessingException ex) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_METADATA_INVALID);
        }
    }
}
