package com.echogle.server.dto;

import com.echogle.server.bo.ArticleMetadata;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

/**
 * 管理员导入文章段落请求参数。
 */
@Data
public class AdminArticleParagraphImportDTO {

    @NotNull(message = "articleId 不能为空")
    private Long articleId;

    @NotEmpty(message = "paragraphs 不能为空")
    @Valid
    private List<ParagraphItem> paragraphs;

    @Data
    public static class ParagraphItem {
        @NotBlank(message = "englishText 不能为空")
        private String englishText;

        @NotBlank(message = "chineseText 不能为空")
        private String chineseText;

        private String audioUrl;

        private String sectionTitle;

        /**
         * 入参允许驼峰；入库前在服务层统一序列化为下划线命名。
         */
        private ArticleMetadata metadata;
    }
}
