package com.echogle.server.vo;

import lombok.Data;

import java.util.List;

/**
 * 管理员导入段落音频时间轴响应。
 */
@Data
public class AdminArticleAudioTimestampImportVO {
    private Long articleId;
    private Integer updatedCount;
    private Integer correctedParagraphCount;
    private Integer correctedSegmentCount;
    private List<WarningItem> warnings;

    @Data
    public static class WarningItem {
        private Integer sortOrder;
        private String type;
        private String message;
    }
}
