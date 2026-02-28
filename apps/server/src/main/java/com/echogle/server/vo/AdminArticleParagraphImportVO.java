package com.echogle.server.vo;

import lombok.Data;

/**
 * 管理员导入文章段落响应。
 */
@Data
public class AdminArticleParagraphImportVO {
    private Long articleId;
    private Integer insertedCount;
}

