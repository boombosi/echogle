package com.echogle.server.common;

import lombok.Data;

/**
 * 通用分页查询类
 */
@Data
public class BasePageQuery {
    /**
     * 页号（从1开始）
     */
    private Integer page=1;
    /**
     * 每页条数
     */
    private Integer pageSize=20;
}
