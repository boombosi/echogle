package com.echogle.server.dto;

import com.echogle.server.common.BasePageQuery;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 文章分页查询参数。
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class ArticleListDTO extends BasePageQuery {

    /**
     * 分类编码，传 all 或空表示不过滤。
     */
    private String categoryCode;

    /**
     * 难度编码，传 all 或空表示不过滤。
     */
    private String difficultyCode;

    /**
     * 是否仅返回收藏文章；null 表示不过滤。
     */
    private Boolean isFavorite;
}
