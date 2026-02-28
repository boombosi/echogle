package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.dto.AdminArticleAudioTimestampImportDTO;
import com.echogle.server.dto.AdminArticleParagraphImportDTO;
import com.echogle.server.service.AdminArticleService;
import com.echogle.server.vo.AdminArticleAudioTimestampImportVO;
import com.echogle.server.vo.AdminArticleParagraphImportVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理员文章接口。
 */
@RestController
@RequestMapping("/admin/articles")
@RequiredArgsConstructor
public class AdminArticleController {
    private final AdminArticleService adminArticleService;

    @PostMapping("/paragraphs/import")
    public ApiResponse<AdminArticleParagraphImportVO> importParagraphs(
            @Valid @RequestBody AdminArticleParagraphImportDTO importDTO
    ) {
        return ApiResponse.success(adminArticleService.importParagraphs(importDTO));
    }

    @PostMapping("/paragraphs/audio-timestamps/import")
    public ApiResponse<AdminArticleAudioTimestampImportVO> importAudioTimestamps(
            @Valid @RequestBody AdminArticleAudioTimestampImportDTO importDTO
    ) {
        return ApiResponse.success(adminArticleService.importParagraphAudioTimestamps(importDTO));
    }

    @PostMapping("/paragraphs/audio-timestamps/full-import")
    public ApiResponse<AdminArticleAudioTimestampImportVO> importAllAudioTimestamps(
            @Valid @RequestBody AdminArticleAudioTimestampImportDTO importDTO
    ) {
        return ApiResponse.success(adminArticleService.importAllParagraphAudioTimestamps(importDTO));
    }
}
