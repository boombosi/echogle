package com.echogle.server.entity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 系统字典表 实体类
 * 对应数据库表：sys_dict
 */
@Data
@TableName("sys_dict")
public class SysDictDO implements Serializable  {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     * IdType.AUTO 对应数据库的 AUTO_INCREMENT
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 字典类型标识，如 ARTICLE_DIFFICULTY
     */
    private String type;

    /**
     * 业务逻辑使用的唯一标识值，如 beginner
     */
    private String dictKey;

    /**
     * 前端展示给用户看的值，如：初级
     */
    private String dictValue;

    /**
     * 显示顺序，数值越小越靠前
     */
    private Integer sortOrder;

    /**
     * 逻辑删除标识 (0: 未删除, 1: 已删除)
     * 对应你 yml 中的 logic-delete-field: isDeleted
     */
    @TableLogic
    private Integer isDeleted;

    /**
     * 记录创建时间
     * fill = FieldFill.INSERT 表示插入时由 MyBatis-Plus 自动填充（可选）
     * 也可以完全依靠数据库的 DEFAULT CURRENT_TIMESTAMP
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime gmtCreate;

    /**
     * 记录最后修改时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime gmtModified;
}