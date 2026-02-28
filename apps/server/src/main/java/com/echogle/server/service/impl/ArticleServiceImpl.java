package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.echogle.server.bo.ArticleDetailRowBO;
import com.echogle.server.bo.SysDictQueryBO;
import com.echogle.server.common.PageResult;
import com.echogle.server.common.UserContext;
import com.echogle.server.convert.ArticleConvert;
import com.echogle.server.dto.ArticleListDTO;
import com.echogle.server.dto.ArticleProgressDTO;
import com.echogle.server.entity.ArticleCategoryDO;
import com.echogle.server.entity.ArticleDO;
import com.echogle.server.entity.SysDictDO;
import com.echogle.server.entity.UserArticleStatDO;
import com.echogle.server.enums.SysDictEnum;
import com.echogle.server.mapper.ArticleMapper;
import com.echogle.server.mapper.UserArticleStatMapper;
import com.echogle.server.service.ArticleCategoryService;
import com.echogle.server.service.ArticleService;
import com.echogle.server.service.SysDictService;
import com.echogle.server.vo.ArticleCategoryVO;
import com.echogle.server.vo.ArticleDetailVO;
import com.echogle.server.vo.ArticleDifficultyVO;
import com.echogle.server.vo.ArticleListVO;
import com.echogle.server.vo.ArticleParagraphVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 文章模块服务实现。
 */
@Service
@RequiredArgsConstructor
public class ArticleServiceImpl extends ServiceImpl<ArticleMapper, ArticleDO> implements ArticleService {

    private static final int NOT_DELETED = 0;

    private final ArticleCategoryService articleCategoryService;
    private final SysDictService sysDictService;
    private final ArticleMapper articleMapper;
    private final UserArticleStatMapper userArticleStatMapper;
    private final ArticleConvert articleConvert;

    @Override
    public List<ArticleCategoryVO> categoryList() {
        List<ArticleCategoryDO> articleCategoryDOList = articleCategoryService.listAll();
        return articleConvert.toArticleCategoryVOList(articleCategoryDOList);
    }

    @Override
    public List<ArticleDifficultyVO> difficultyList() {
        SysDictQueryBO sysDictQueryBO = new SysDictQueryBO();
        sysDictQueryBO.setType(SysDictEnum.ARTICLE_DIFFICULTY.getCode());
        List<SysDictDO> sysDictDOList = sysDictService.list(sysDictQueryBO);
        return articleConvert.toArticleDifficultyVOList(sysDictDOList);
    }

    @Override
    public PageResult<ArticleListVO> articlePage(ArticleListDTO articlePageDTO) {
        Long userId = UserContext.getUserId();
        Page<ArticleDO> page = new Page<>(articlePageDTO.getPage(), articlePageDTO.getPageSize());
        IPage<ArticleListVO> articleListVOPage = articleMapper.queryArticlePage(page, articlePageDTO, userId);
        return PageResult.of(articleListVOPage);
    }

    @Override
    public ArticleDetailVO detail(Long articleId) {
        List<ArticleDetailRowBO> articleDetailRowBOList = articleMapper.queryDetail(articleId);
        ArticleDetailVO articleDetailVO = new ArticleDetailVO();
        if (articleDetailRowBOList != null && !articleDetailRowBOList.isEmpty()) {
            articleDetailVO.setAuthor(articleDetailRowBOList.get(0).getAuthor());
            articleDetailVO.setDescription(articleDetailRowBOList.get(0).getDescription());
            articleDetailVO.setTitle(articleDetailRowBOList.get(0).getTitle());
            articleDetailVO.setCategoryCode(articleDetailRowBOList.get(0).getCategoryCode());
            articleDetailVO.setId(articleDetailRowBOList.get(0).getId());
            articleDetailVO.setDifficultyCode(articleDetailRowBOList.get(0).getDifficultyCode());
            articleDetailVO.setReadTimeMinutes(articleDetailRowBOList.get(0).getReadTimeMinutes());
            articleDetailVO.setSourceUrl(articleDetailRowBOList.get(0).getSourceUrl());
            List<ArticleParagraphVO> paragraphs = articleConvert.toArticleParagraphVOList(articleDetailRowBOList);
            articleDetailVO.setParagraphs(paragraphs);
        }
        return articleDetailVO;
    }

    @Override
    public Void progress(Long articleId, ArticleProgressDTO articleProgressDTO) {
        Long userId = UserContext.getUserId();
        // 阅读进度使用历史最大值，最近阅读时间每次上报都刷新。
        userArticleStatMapper.upsertReadProgress(
                userId,
                articleId,
                articleProgressDTO.getProgress(),
                articleProgressDTO.getLastReadTime()
        );
        return null;
    }

    @Override
    public Void favoriteArticle(Long articleId) {
        Long userId = UserContext.getUserId();
        userArticleStatMapper.upsertFavorite(userId, articleId);
        return null;
    }

    @Override
    public Void unfavoriteArticle(Long articleId) {
        LambdaUpdateWrapper<UserArticleStatDO> updateWrapper = new LambdaUpdateWrapper<UserArticleStatDO>();
        updateWrapper.eq(UserArticleStatDO::getArticleId, articleId)
                .eq(UserArticleStatDO::getUserId, UserContext.getUserId())
                .eq(UserArticleStatDO::getDeleted, NOT_DELETED)
                .set(UserArticleStatDO::getFavorite, 0);
        userArticleStatMapper.update(updateWrapper);
        return null;
    }
}
