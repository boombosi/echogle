package com.echogle.server.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

/**
 * 管理员导入段落音频时间轴请求参数。
 */
@Data
public class AdminArticleAudioTimestampImportDTO {

    @NotNull(message = "articleId 不能为空")
    private Long articleId;

    @NotEmpty(message = "paragraphTimestamps 不能为空")
    @Valid
    private List<ParagraphTimestampItem> paragraphTimestamps;

    @Data
    public static class ParagraphTimestampItem {
        @NotNull(message = "sortOrder 不能为空")
        @Min(value = 1, message = "sortOrder 必须大于等于 1")
        private Integer sortOrder;

        @NotEmpty(message = "audioTimestamps 不能为空")
        @Valid
        private List<AudioTimestampItem> audioTimestamps;
    }

    @Data
    public static class AudioTimestampItem {
        @NotNull(message = "start 不能为空")
        @DecimalMin(value = "0", message = "start 必须大于等于 0")
        private Double start;

        @NotNull(message = "end 不能为空")
        @DecimalMin(value = "0", message = "end 必须大于等于 0")
        private Double end;

        @NotBlank(message = "text 不能为空")
        private String text;
    }
}
