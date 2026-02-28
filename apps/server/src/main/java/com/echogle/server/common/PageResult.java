package com.echogle.server.common;

import com.baomidou.mybatisplus.core.metadata.IPage;
import lombok.Data;

import java.util.List;

/**
 * 通用分页响应对象
 * <p>
 * 用于统一封装 MyBatis Plus 的分页结果返回给前端
 *
 * @param <T> 数据列表的元素类型
 */
@Data
public class PageResult<T> {

    /**
     * 当前页码
     */
    private long current;

    /**
     * 每页显示条数
     */
    private long size;

    /**
     * 总记录数
     */
    private long total;

    /**
     * 当前页数据列表
     */
    private List<T> data;



    /**
     * 将 MyBatis Plus 的 IPage 分页对象转换为自定义 PageResult
     *
     * @param page MyBatis Plus 的分页结果对象
     * @param <T>  数据类型
     * @return 封装后的分页结果
     */
    public static <T> PageResult<T> of(IPage<T> page) {
        PageResult<T> pageResult = new PageResult<>();
        pageResult.setCurrent(page.getCurrent());
        pageResult.setSize(page.getSize());
        pageResult.setTotal(page.getTotal());
        pageResult.setData(page.getRecords());
        return pageResult;
    }
}