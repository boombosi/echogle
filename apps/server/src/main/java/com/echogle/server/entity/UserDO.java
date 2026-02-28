package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 用户基础信息实体类 (DO)
 */
@Data
@TableName("user") // 对应数据库表名
public class UserDO {

    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO) // 对应 SQL 中的 AUTO_INCREMENT
    private Long id;

    /**
     * 邮箱账号 (登录唯一标识)
     */
    private String email;

    /**
     * 加密密码 (BCrypt/Argon2)
     */
    private String password;

    /**
     * 用户昵称
     */
    private String nickname;

    /**
     * 头像URL
     */
    private String avatar;

    /**
     * 角色编码 (USER, ADMIN)
     */
    private String roleCode;

    /**
     * 状态 1:正常 0:禁用
     */
    private Integer status;

    /**
     * 逻辑删除 1:已删 0:未删
     * 根据你的 application.yml 配置，这里自动对应逻辑删除逻辑
     */
    @TableField("is_deleted")
    private Integer deleted;

    /**
     * 注册时间
     * 对应数据库 gmt_create
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime gmtCreate;

    /**
     * 修改时间
     * 对应数据库 gmt_modified
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime gmtModified;
}