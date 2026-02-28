package com.echogle.server.service;

import com.echogle.server.common.PageResult;
import com.echogle.server.dto.ArticleListDTO;
import com.echogle.server.dto.ArticleProgressDTO;
import com.echogle.server.vo.ArticleCategoryVO;
import com.echogle.server.vo.ArticleDetailVO;
import com.echogle.server.vo.ArticleDifficultyVO;
import com.echogle.server.vo.ArticleListVO;

import java.util.List;


public interface ArticleService {
    List<ArticleCategoryVO> categoryList();

    List<ArticleDifficultyVO> difficultyList();
    PageResult<ArticleListVO> articlePage(ArticleListDTO articleListDTO);
    ArticleDetailVO detail(Long articleId);

    Void progress(Long articleId, ArticleProgressDTO articleProgressDTO);

    Void favoriteArticle(Long articleId);

    Void unfavoriteArticle(Long articleId);
}
