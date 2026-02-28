package com.echogle.server.service;

import com.echogle.server.dto.AdminArticleAudioTimestampImportDTO;
import com.echogle.server.dto.AdminArticleParagraphImportDTO;
import com.echogle.server.vo.AdminArticleAudioTimestampImportVO;
import com.echogle.server.vo.AdminArticleParagraphImportVO;

public interface AdminArticleService {
    AdminArticleParagraphImportVO importParagraphs(AdminArticleParagraphImportDTO importDTO);

    AdminArticleAudioTimestampImportVO importParagraphAudioTimestamps(AdminArticleAudioTimestampImportDTO importDTO);

    AdminArticleAudioTimestampImportVO importAllParagraphAudioTimestamps(AdminArticleAudioTimestampImportDTO importDTO);
}
