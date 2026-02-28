package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.common.PageResult;
import com.echogle.server.dto.ArticleListDTO;
import com.echogle.server.dto.ArticleProgressDTO;
import com.echogle.server.service.ArticleService;
import com.echogle.server.vo.ArticleCategoryVO;
import com.echogle.server.vo.ArticleDetailVO;
import com.echogle.server.vo.ArticleDifficultyVO;
import com.echogle.server.vo.ArticleListVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/articles")
@RequiredArgsConstructor
public class ArticleController {
    private final ArticleService articleService;
    @GetMapping("/categories")
    public ApiResponse<List<ArticleCategoryVO>> categoryList(){
     return ApiResponse.success(articleService.categoryList());
    }
    @GetMapping("/difficulties")
    public ApiResponse<List<ArticleDifficultyVO>> difficultyList(){
        return ApiResponse.success(articleService.difficultyList());
    }
    @PostMapping("/page")
    public ApiResponse<PageResult<ArticleListVO>> page(@Valid @RequestBody ArticleListDTO articleListDTO){
          return ApiResponse.success(articleService.articlePage(articleListDTO));
    }
    @GetMapping("/{id}")
    public ApiResponse<ArticleDetailVO> detail(@PathVariable("id") Long articleId){
        return ApiResponse.success(articleService.detail(articleId));
    }
    @PostMapping("/{id}/favorite")
    public ApiResponse<Void> favoriteArticle(@PathVariable("id") Long articleId){
        return ApiResponse.success(articleService.favoriteArticle(articleId));
    }
      @PostMapping("/{id}/unfavorite")
      public ApiResponse<Void> unfavoriteArticle(@PathVariable("id")  Long articleId){
        return ApiResponse.success(articleService.unfavoriteArticle(articleId));
      }
    @PostMapping("/{id}/progress")
    public ApiResponse<Void> progress(@PathVariable("id") Long articleId,@Valid @RequestBody ArticleProgressDTO articleProgressDTO){
         return ApiResponse.success(articleService.progress(articleId,articleProgressDTO));
    }
}
