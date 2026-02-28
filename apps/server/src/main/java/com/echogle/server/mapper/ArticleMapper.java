package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.echogle.server.bo.ArticleDetailRowBO;
import com.echogle.server.dto.ArticleListDTO;
import com.echogle.server.entity.ArticleDO;
import com.echogle.server.vo.ArticleListVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ArticleMapper extends BaseMapper<ArticleDO> {

    IPage<ArticleListVO> queryArticlePage(
            IPage<ArticleDO> page,
            @Param("dto") ArticleListDTO articleListDTO,
            @Param("userId") Long userId
    );

    List<ArticleDetailRowBO> queryDetail(@Param("articleId") Long articleId);
}
