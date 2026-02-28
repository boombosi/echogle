package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 用户单词本实体类
 * 对应数据表：user_wordbook
 */
@Data
@TableName("user_wordbook")
public class UserWordbookDO implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     * bigint unsigned
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 所属用户ID
     * 关联 user.id
     */
    @TableField("user_id")
    private Long userId;

    /**
     * 单词本名称
     * 最大长度 100
     */
    @TableField("name")
    private String name;

    /**
     * 单词本描述
     * 最大长度 255
     */
    @TableField("description")
    private String description;

    /**
     * 是否默认生词本
     * 0-否
     * 1-是
     */
    @TableField("is_default")
    private Integer isDefault;

    /**
     * 逻辑删除标识
     * 0-未删除
     * 1-已删除
     */
    @TableLogic
    @TableField("is_deleted")
    private Integer deleted;

    /**
     * 创建时间
     * 数据库自动维护
     */
    @TableField(value = "gmt_create", fill = FieldFill.INSERT)
    private LocalDateTime gmtCreate;

    /**
     * 修改时间
     * 数据库自动维护
     */
    @TableField(value = "gmt_modified", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime gmtModified;
}
