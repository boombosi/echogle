package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 文章信息表
 *
 * @author YourName
 * @date 2026/02/10
 */
@Data
@TableName("article")
public class ArticleDO implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO) // 对应 bigint unsigned 和 auto_increment
    private Long id;

    /**
     * 文章标题
     */
    private String title;

    /**
     * 作者
     */
    private String author;

    /**
     * 文章简述/摘要
     */
    private String description;

    /**
     * 分类代码
     */
    private String categoryCode;

    /**
     * 难易等级代码
     */
    private String difficultyCode;

    /**
     * 封面图URL（如有）
     */
    private String coverImage;

    /**
     * 全文音频URL（如有）
     */
    private String audioUrl;

    /**
     * 预估阅读时间（分钟）
     */
    private Integer readTimeMinutes;

    /**
     * 状态 0-下架 1-发布
     */
    private Integer status;

    /**
     * 是否删除 1-已删 0-未删
     * 注意：阿里规约强制要求 POJO 属性名不加 is 前缀
     */
    @TableField("is_deleted")
    private Integer deleted;

    /**
     * 创建时间
     */
    private LocalDateTime gmtCreate;

    /**
     * 修改时间
     */
    private LocalDateTime gmtModified;
}