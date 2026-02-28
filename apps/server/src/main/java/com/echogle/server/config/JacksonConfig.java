package com.echogle.server.config;

import com.echogle.server.config.jackson.StringToLongDeserializer;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JacksonConfig {

    /**
     * 统一 Long 包装类型的 JSON 序列化/反序列化：
     * ID 等 Long 字段按字符串传输，避免前端精度问题。
     */
    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jacksonLongCustomizer() {
        StringToLongDeserializer longDeserializer = new StringToLongDeserializer();
        return builder -> {
            builder.serializerByType(Long.class, ToStringSerializer.instance);
            builder.deserializerByType(Long.class, longDeserializer);
        };
    }
}
