package com.echogle.server.config.mybatis;

import com.echogle.server.bo.ArticleMetadata;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import lombok.extern.slf4j.Slf4j;
import org.apache.ibatis.type.BaseTypeHandler;
import org.apache.ibatis.type.JdbcType;
import org.apache.ibatis.type.MappedJdbcTypes;
import org.apache.ibatis.type.MappedTypes;

import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;

/**
 * 段落 metadata 类型处理器，仅负责读取时 JSON 到对象的转换。
 */
@MappedTypes(ArticleMetadata.class)
@MappedJdbcTypes(value = JdbcType.VARCHAR, includeNullJdbcType = true)
@Slf4j
public class ArticleMetadataTypeHandler extends BaseTypeHandler<ArticleMetadata> {

    private static final ObjectMapper OBJECT_MAPPER = JsonMapper.builder()
            // metadata 结构会持续演进，忽略未知字段以保证兼容旧代码。
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
            .build();

    @Override
    public void setNonNullParameter(PreparedStatement ps, int i, ArticleMetadata parameter, JdbcType jdbcType)
            throws SQLException {
        // 当前业务不在 SQL 层写入 metadata，统一写入 null。
        ps.setNull(i, Types.VARCHAR);
    }

    @Override
    public ArticleMetadata getNullableResult(ResultSet rs, String columnName) throws SQLException {
        return parseMetadata(rs.getString(columnName), "columnName=" + columnName);
    }

    @Override
    public ArticleMetadata getNullableResult(ResultSet rs, int columnIndex) throws SQLException {
        return parseMetadata(rs.getString(columnIndex), "columnIndex=" + columnIndex);
    }

    @Override
    public ArticleMetadata getNullableResult(CallableStatement cs, int columnIndex) throws SQLException {
        return parseMetadata(cs.getString(columnIndex), "callableColumnIndex=" + columnIndex);
    }

    /**
     * 解析失败时记录错误并返回 null，避免单条坏数据中断整篇文章查询。
     */
    private ArticleMetadata parseMetadata(String raw, String location) {
        if (raw == null) {
            return null;
        }

        String value = raw.trim();
        if (value.isEmpty()) {
            return null;
        }

        try {
            return OBJECT_MAPPER.readValue(value, ArticleMetadata.class);
        } catch (Exception ex) {
            log.error("文章段落 metadata 解析失败，location={}, raw={}", location, value, ex);
            return null;
        }
    }
}
