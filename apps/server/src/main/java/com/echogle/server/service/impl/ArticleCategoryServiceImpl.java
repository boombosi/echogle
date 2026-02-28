package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.echogle.server.entity.ArticleCategoryDO;
import com.echogle.server.mapper.ArticleCategoryMapper;
import com.echogle.server.service.ArticleCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ArticleCategoryServiceImpl extends ServiceImpl<ArticleCategoryMapper, ArticleCategoryDO> implements ArticleCategoryService {
    public List<ArticleCategoryDO> listAll(){
       LambdaQueryWrapper<ArticleCategoryDO> queryWrapper = new LambdaQueryWrapper<>();
       queryWrapper.select(ArticleCategoryDO::getCode,ArticleCategoryDO::getName,ArticleCategoryDO::getSortOrder)
               .orderByAsc(ArticleCategoryDO::getSortOrder);
       return this.list(queryWrapper);
    }
}
