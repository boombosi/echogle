package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 用户文章交互状态表
 *
 * @author YourName
 * @date 2026/02/10
 */
@Data
@TableName("user_article_stat")
public class UserArticleStatDO implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 自增主键
     */
    private Long id;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 文章ID
     */
    private Long articleId;

    /**
     * 是否收藏 1-是 0-否
     * 映射数据库 is_favorite，注意去掉 is 前缀
     */
    @TableField("is_favorite")
    private Integer favorite;

    /**
     * 阅读进度 0-100
     */
    private Integer readProgress;

    /**
     * 最后阅读时间
     */
    private LocalDateTime lastReadTime;

    /**
     * 创建时间
     */
    private LocalDateTime gmtCreate;

    /**
     * 修改时间
     */
    private LocalDateTime gmtModified;
    /**
     * 逻辑删除
     */
    @TableField("is_deleted")
    private Integer deleted;
}