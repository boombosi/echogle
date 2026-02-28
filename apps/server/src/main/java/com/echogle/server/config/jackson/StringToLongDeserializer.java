package com.echogle.server.config.jackson;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.JsonToken;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.exc.InvalidFormatException;

import java.io.IOException;

public class StringToLongDeserializer extends JsonDeserializer<Long> {

    @Override
    public Long deserialize(JsonParser parser, DeserializationContext context) throws IOException {
        JsonToken token = parser.currentToken();
        if (token == JsonToken.VALUE_NUMBER_INT) {
            return parser.getLongValue();
        }
        if (token == JsonToken.VALUE_STRING) {
            String raw = parser.getText();
            if (raw == null) {
                return null;
            }
            String value = raw.trim();
            if (value.isEmpty()) {
                return null;
            }
            try {
                return Long.valueOf(value);
            } catch (NumberFormatException ex) {
                throw InvalidFormatException.from(parser, "Long 类型字段仅支持数字或数字字符串", raw, Long.class);
            }
        }
        if (token == JsonToken.VALUE_NULL) {
            return null;
        }
        throw InvalidFormatException.from(parser, "Long 类型字段格式非法", parser.getText(), Long.class);
    }
}
