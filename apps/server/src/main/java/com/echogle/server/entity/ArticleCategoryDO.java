package com.echogle.server.entity;


import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 文章分类实体类
 */
@Data
@TableName("article_category") // 映射数据库表名
public class ArticleCategoryDO {

    @TableId(type = IdType.AUTO) // 对应 bigint unsigned 和 auto_increment
    private Long id;

    private String name;

    /**
     * 分类编码
     */
    private String code;

    private Long parentId;

    private Integer sortOrder;

    @TableLogic // 开启 MyBatis-Plus 的逻辑删除功能
    private Integer isDeleted;

    // 注意：阿里规范中建议使用 gmtCreate 这种命名，对应数据库的 gmt_create
    @TableField(fill = FieldFill.INSERT) // 插入时自动填充
    private LocalDateTime gmtCreate;

    @TableField(fill = FieldFill.INSERT_UPDATE) // 插入和修改时自动填充
    private LocalDateTime gmtModified;
}