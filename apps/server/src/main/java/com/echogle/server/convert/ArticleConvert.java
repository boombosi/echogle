package com.echogle.server.convert;

import com.echogle.server.bo.ArticleDetailRowBO;
import com.echogle.server.entity.ArticleCategoryDO;
import com.echogle.server.entity.SysDictDO;
import com.echogle.server.vo.ArticleCategoryVO;
import com.echogle.server.vo.ArticleDifficultyVO;
import com.echogle.server.vo.ArticleParagraphVO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ArticleConvert {
    List<ArticleCategoryVO> toArticleCategoryVOList(List<ArticleCategoryDO> articleCategoryDOList);

    List<ArticleDifficultyVO> toArticleDifficultyVOList(List<SysDictDO> sysDictDOList);

    List<ArticleParagraphVO> toArticleParagraphVOList(List<ArticleDetailRowBO> articleDetailRowBOList);

    ArticleCategoryVO toVO(ArticleCategoryDO articleCategoryDO);

    @Mapping(target = "code", source = "dictKey")
    @Mapping(target = "name", source = "dictValue")
    ArticleDifficultyVO toVO(SysDictDO sysDictDO);

    @Mapping(target = "audioTimestamps", source = "audioTimestamp")
    ArticleParagraphVO toVO(ArticleDetailRowBO articleDetailRowBO);
}
