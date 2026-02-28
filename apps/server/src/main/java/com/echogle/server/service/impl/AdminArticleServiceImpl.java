package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.echogle.server.bo.AdminArticleParagraphInsertBO;
import com.echogle.server.bo.ArticleMetadata;
import com.echogle.server.common.UserContext;
import com.echogle.server.component.ArticleMetadataSnakeCaseSerializer;
import com.echogle.server.dto.AdminArticleAudioTimestampImportDTO;
import com.echogle.server.dto.AdminArticleParagraphImportDTO;
import com.echogle.server.entity.ArticleDO;
import com.echogle.server.entity.UserDO;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.mapper.AdminArticleMapper;
import com.echogle.server.mapper.ArticleMapper;
import com.echogle.server.mapper.UserMapper;
import com.echogle.server.service.AdminArticleService;
import com.echogle.server.vo.AdminArticleAudioTimestampImportVO;
import com.echogle.server.vo.AdminArticleParagraphImportVO;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * 管理员文章导入服务。
 */
@Service
@RequiredArgsConstructor
public class AdminArticleServiceImpl implements AdminArticleService {

    private static final int NOT_DELETED = 0;
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ITEM_TYPE_WORD = "word";
    private static final String ITEM_TYPE_PHRASE = "phrase";
    private static final String WARNING_TYPE_TEXT_MISMATCH_UNRESOLVED = "TEXT_MISMATCH_UNRESOLVED";
    private static final String ARTICLE_PARAGRAPH_AUDIO_URL_TEMPLATE =
            "http://81.70.38.214/audio/article/%d/%d.mp3";
    private static final Pattern LX_START_TAG_PATTERN = Pattern.compile("<lx\\s+id=\"[^\"]+\">");
    private static final String LX_END_TAG = "</lx>";

    private final AdminArticleMapper adminArticleMapper;
    private final ArticleMapper articleMapper;
    private final UserMapper userMapper;
    private final ArticleMetadataSnakeCaseSerializer metadataSnakeCaseSerializer;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AdminArticleParagraphImportVO importParagraphs(AdminArticleParagraphImportDTO importDTO) {
        Long userId = getCurrentUserId();
        assertAdmin(userId);
        assertArticleExists(importDTO.getArticleId());
        assertArticleHasNoParagraph(importDTO.getArticleId());

        List<AdminArticleParagraphInsertBO> insertRows = buildInsertRows(importDTO);
        int inserted = adminArticleMapper.batchInsertParagraphs(insertRows);
        if (inserted != insertRows.size()) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_PARAGRAPH_IMPORT_FAILED);
        }

        AdminArticleParagraphImportVO importVO = new AdminArticleParagraphImportVO();
        importVO.setArticleId(importDTO.getArticleId());
        importVO.setInsertedCount(inserted);
        return importVO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AdminArticleAudioTimestampImportVO importParagraphAudioTimestamps(AdminArticleAudioTimestampImportDTO importDTO) {
        Long userId = getCurrentUserId();
        assertAdmin(userId);
        assertArticleExists(importDTO.getArticleId());

        int paragraphCount = assertArticleHasParagraph(importDTO.getArticleId());
        AudioTimestampImportPrepareResult prepareResult = prepareAudioTimestampImport(importDTO, paragraphCount, false);

        int updatedCount = 0;
        for (Map.Entry<Integer, String> entry : prepareResult.getSortOrderToJsonMap().entrySet()) {
            Integer sortOrder = entry.getKey();
            String audioTimestampJson = entry.getValue();
            String audioUrl = buildParagraphAudioUrl(importDTO.getArticleId(), sortOrder);
            assertAudioTimestampNotImported(importDTO.getArticleId(), sortOrder);
            int updated = adminArticleMapper.updateAudioTimestampAndAutoFillAudioUrlByArticleIdAndSortOrder(
                    importDTO.getArticleId(),
                    sortOrder,
                    audioTimestampJson,
                    audioUrl
            );
            if (updated != 1) {
                throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_IMPORT_FAILED);
            }
            updatedCount += updated;
        }

        AdminArticleAudioTimestampImportVO importVO = new AdminArticleAudioTimestampImportVO();
        importVO.setArticleId(importDTO.getArticleId());
        importVO.setUpdatedCount(updatedCount);
        importVO.setCorrectedParagraphCount(prepareResult.getCorrectedParagraphCount());
        importVO.setCorrectedSegmentCount(prepareResult.getCorrectedSegmentCount());
        importVO.setWarnings(prepareResult.getWarnings());
        return importVO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AdminArticleAudioTimestampImportVO importAllParagraphAudioTimestamps(AdminArticleAudioTimestampImportDTO importDTO) {
        Long userId = getCurrentUserId();
        assertAdmin(userId);
        assertArticleExists(importDTO.getArticleId());

        int paragraphCount = assertArticleHasParagraph(importDTO.getArticleId());
        if (importDTO.getParagraphTimestamps().size() != paragraphCount) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_COUNT_MISMATCH);
        }
        assertArticleAudioTimestampNotImported(importDTO.getArticleId());

        AudioTimestampImportPrepareResult prepareResult = prepareAudioTimestampImport(importDTO, paragraphCount, true);
        int updatedCount = 0;
        for (Map.Entry<Integer, String> entry : prepareResult.getSortOrderToJsonMap().entrySet()) {
            Integer sortOrder = entry.getKey();
            String audioTimestampJson = entry.getValue();
            String audioUrl = buildParagraphAudioUrl(importDTO.getArticleId(), sortOrder);
            int updated = adminArticleMapper.updateAudioTimestampAndAutoFillAudioUrlByArticleIdAndSortOrder(
                    importDTO.getArticleId(),
                    sortOrder,
                    audioTimestampJson,
                    audioUrl
            );
            if (updated != 1) {
                throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_IMPORT_FAILED);
            }
            updatedCount += updated;
        }

        AdminArticleAudioTimestampImportVO importVO = new AdminArticleAudioTimestampImportVO();
        importVO.setArticleId(importDTO.getArticleId());
        importVO.setUpdatedCount(updatedCount);
        importVO.setCorrectedParagraphCount(prepareResult.getCorrectedParagraphCount());
        importVO.setCorrectedSegmentCount(prepareResult.getCorrectedSegmentCount());
        importVO.setWarnings(Collections.emptyList());
        return importVO;
    }

    private Long getCurrentUserId() {
        Long userId = UserContext.getUserId();
        if (userId == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }
        return userId;
    }

    private void assertAdmin(Long userId) {
        LambdaQueryWrapper<UserDO> userQuery = new LambdaQueryWrapper<UserDO>()
                .eq(UserDO::getId, userId)
                .eq(UserDO::getDeleted, NOT_DELETED)
                .last("LIMIT 1");
        UserDO currentUser = userMapper.selectOne(userQuery);
        if (currentUser == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }
        String roleCode = normalizeNullable(currentUser.getRoleCode());
        if (!Objects.equals(ROLE_ADMIN, roleCode == null ? null : roleCode.toUpperCase(Locale.ROOT))) {
            throw new BusinessException(ErrorCodeEnum.FORBIDDEN);
        }
    }

    private void assertArticleExists(Long articleId) {
        LambdaQueryWrapper<ArticleDO> articleQuery = new LambdaQueryWrapper<ArticleDO>()
                .eq(ArticleDO::getId, articleId)
                .eq(ArticleDO::getDeleted, NOT_DELETED);
        Long count = articleMapper.selectCount(articleQuery);
        if (count == null || count == 0) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_NOT_FOUND);
        }
    }

    private void assertArticleHasNoParagraph(Long articleId) {
        Integer existingCount = adminArticleMapper.countActiveParagraphByArticleId(articleId);
        if (existingCount != null && existingCount > 0) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_PARAGRAPH_ALREADY_EXISTS);
        }
    }

    private int assertArticleHasParagraph(Long articleId) {
        Integer paragraphCount = adminArticleMapper.countActiveParagraphByArticleId(articleId);
        if (paragraphCount == null || paragraphCount <= 0) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_PARAGRAPH_NOT_FOUND);
        }
        return paragraphCount;
    }

    private void assertAudioTimestampNotImported(Long articleId, Integer sortOrder) {
        Integer existingCount = adminArticleMapper
                .countParagraphWithNonEmptyAudioTimestampByArticleIdAndSortOrder(articleId, sortOrder);
        if (existingCount != null && existingCount > 0) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_ALREADY_EXISTS);
        }
    }

    private void assertArticleAudioTimestampNotImported(Long articleId) {
        Integer existingCount = adminArticleMapper.countParagraphWithNonEmptyAudioTimestampByArticleId(articleId);
        if (existingCount != null && existingCount > 0) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_ALREADY_EXISTS);
        }
    }

    /**
     * 构建最终可入库的时间轴 JSON，同时统计自动修正数量与 warning。
     */
    private AudioTimestampImportPrepareResult prepareAudioTimestampImport(
            AdminArticleAudioTimestampImportDTO importDTO,
            int paragraphCount,
            boolean strictMode
    ) {
        Map<Integer, String> sortOrderToJsonMap = new LinkedHashMap<>(importDTO.getParagraphTimestamps().size());
        List<AdminArticleAudioTimestampImportVO.WarningItem> warnings = new ArrayList<>();
        int correctedParagraphCount = 0;
        int correctedSegmentCount = 0;

        for (int rowIndex = 0; rowIndex < importDTO.getParagraphTimestamps().size(); rowIndex++) {
            AdminArticleAudioTimestampImportDTO.ParagraphTimestampItem paragraphItem =
                    importDTO.getParagraphTimestamps().get(rowIndex);
            Integer sortOrder = paragraphItem.getSortOrder();
            if (sortOrder == null || sortOrder < 1 || sortOrder > paragraphCount) {
                throw new BusinessException(
                        ErrorCodeEnum.PARAM_ERROR,
                        String.format("paragraphTimestamps[%d].sortOrder 超出范围", rowIndex)
                );
            }
            if (strictMode && !Objects.equals(sortOrder, rowIndex + 1)) {
                throw new BusinessException(
                        ErrorCodeEnum.PARAM_ERROR,
                        String.format(
                                "paragraphTimestamps[%d].sortOrder 必须等于 %d（按段落顺序导入）",
                                rowIndex,
                                rowIndex + 1
                        )
                );
            }
            if (sortOrderToJsonMap.containsKey(sortOrder)) {
                throw new BusinessException(
                        ErrorCodeEnum.PARAM_ERROR,
                        String.format("paragraphTimestamps[%d].sortOrder 重复", rowIndex)
                );
            }

            TimestampTextCorrectionResult correctionResult = tryCorrectSegmentTextsByParagraphPlainText(
                    importDTO.getArticleId(),
                    sortOrder,
                    paragraphItem.getAudioTimestamps(),
                    rowIndex,
                    strictMode
            );
            String audioTimestampJson = serializeAudioTimestamps(correctionResult.getSegments(), rowIndex);
            sortOrderToJsonMap.put(sortOrder, audioTimestampJson);

            if (correctionResult.getCorrectedSegmentCount() > 0) {
                correctedParagraphCount += 1;
                correctedSegmentCount += correctionResult.getCorrectedSegmentCount();
            }
            if (correctionResult.getWarning() != null) {
                warnings.add(correctionResult.getWarning());
            }
        }

        return new AudioTimestampImportPrepareResult(
                sortOrderToJsonMap,
                correctedParagraphCount,
                correctedSegmentCount,
                warnings
        );
    }

    /**
     * 仅修正“空白差异”：如句间缺空格。全量导入严格模式下，任一非空白不匹配直接失败。
     */
    private TimestampTextCorrectionResult tryCorrectSegmentTextsByParagraphPlainText(
            Long articleId,
            Integer sortOrder,
            List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> audioTimestampItems,
            int rowIndex,
            boolean strictMode
    ) {
        for (int segmentIndex = 0; segmentIndex < audioTimestampItems.size(); segmentIndex++) {
            validateAudioTimestampSegment(audioTimestampItems.get(segmentIndex), rowIndex, segmentIndex);
        }

        String englishText = adminArticleMapper.selectEnglishTextByArticleIdAndSortOrder(articleId, sortOrder);
        if (!StringUtils.hasText(englishText)) {
            return handleTextMismatch(
                    strictMode,
                    rowIndex,
                    sortOrder,
                    audioTimestampItems,
                    "段落原文为空，无法完成严格文本校验"
            );
        }

        String paragraphPlainText = stripLxTags(englishText);
        if (!StringUtils.hasText(paragraphPlainText)) {
            return handleTextMismatch(
                    strictMode,
                    rowIndex,
                    sortOrder,
                    audioTimestampItems,
                    "段落纯文本为空，无法完成严格文本校验"
            );
        }

        List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> correctedSegments =
                new ArrayList<>(audioTimestampItems.size());
        int correctedCount = 0;
        int cursor = 0;

        for (int segmentIndex = 0; segmentIndex < audioTimestampItems.size(); segmentIndex++) {
            AdminArticleAudioTimestampImportDTO.AudioTimestampItem segment = audioTimestampItems.get(segmentIndex);
            String segmentText = segment.getText();

            SegmentMatchRange matchRange = findSegmentMatchRange(paragraphPlainText, segmentText, cursor);
            if (matchRange == null) {
                return handleTextMismatch(
                        strictMode,
                        rowIndex,
                        sortOrder,
                        audioTimestampItems,
                        String.format("第%d个时间片在段落原文中未找到", segmentIndex + 1)
                );
            }

            String gap = paragraphPlainText.substring(cursor, matchRange.getStart());
            if (containsNonWhitespace(gap)) {
                return handleTextMismatch(
                        strictMode,
                        rowIndex,
                        sortOrder,
                        audioTimestampItems,
                        String.format("第%d个时间片前存在非空白差异", segmentIndex + 1)
                );
            }

            String correctedText = paragraphPlainText.substring(cursor, matchRange.getEndExclusive());
            if (!Objects.equals(correctedText, segmentText)) {
                correctedCount += 1;
            }

            AdminArticleAudioTimestampImportDTO.AudioTimestampItem corrected =
                    new AdminArticleAudioTimestampImportDTO.AudioTimestampItem();
            corrected.setStart(segment.getStart());
            corrected.setEnd(segment.getEnd());
            corrected.setText(correctedText);
            correctedSegments.add(corrected);

            cursor = matchRange.getEndExclusive();
        }

        String tail = paragraphPlainText.substring(cursor);
        if (containsNonWhitespace(tail)) {
            return handleTextMismatch(
                    strictMode,
                    rowIndex,
                    sortOrder,
                    audioTimestampItems,
                    "时间片未覆盖段落末尾非空白文本"
            );
        }

        if (!tail.isEmpty() && !correctedSegments.isEmpty()) {
            int lastIndex = correctedSegments.size() - 1;
            AdminArticleAudioTimestampImportDTO.AudioTimestampItem lastSegment = correctedSegments.get(lastIndex);
            String mergedTailText = lastSegment.getText() + tail;
            if (!Objects.equals(lastSegment.getText(), mergedTailText)) {
                lastSegment.setText(mergedTailText);
                correctedCount += 1;
            }
        }

        return TimestampTextCorrectionResult.withCorrection(correctedSegments, correctedCount);
    }

    private TimestampTextCorrectionResult handleTextMismatch(
            boolean strictMode,
            int rowIndex,
            Integer sortOrder,
            List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> audioTimestampItems,
            String mismatchMessage
    ) {
        if (strictMode) {
            throw new BusinessException(
                    ErrorCodeEnum.PARAM_ERROR,
                    String.format(
                            "paragraphTimestamps[%d].audioTimestamps 文本校验失败: %s",
                            rowIndex,
                            mismatchMessage
                    )
            );
        }
        return TimestampTextCorrectionResult.withWarning(
                audioTimestampItems,
                buildTextMismatchWarning(sortOrder, mismatchMessage + "，已保留原始时间片文本")
        );
    }

    private String serializeAudioTimestamps(
            List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> audioTimestampItems,
            int rowIndex
    ) {
        for (int segmentIndex = 0; segmentIndex < audioTimestampItems.size(); segmentIndex++) {
            AdminArticleAudioTimestampImportDTO.AudioTimestampItem segment = audioTimestampItems.get(segmentIndex);
            validateAudioTimestampSegment(segment, rowIndex, segmentIndex);
        }
        try {
            return objectMapper.writeValueAsString(audioTimestampItems);
        } catch (JsonProcessingException e) {
            throw new BusinessException(ErrorCodeEnum.ARTICLE_AUDIO_TIMESTAMP_IMPORT_FAILED);
        }
    }

    private void validateAudioTimestampSegment(
            AdminArticleAudioTimestampImportDTO.AudioTimestampItem segment,
            int rowIndex,
            int segmentIndex
    ) {
        if (segment == null) {
            throw new BusinessException(
                    ErrorCodeEnum.PARAM_ERROR,
                    String.format("paragraphTimestamps[%d].audioTimestamps[%d] 不能为空", rowIndex, segmentIndex)
            );
        }

        Double start = segment.getStart();
        Double end = segment.getEnd();
        if (start == null || end == null || !Double.isFinite(start) || !Double.isFinite(end)) {
            throw new BusinessException(
                    ErrorCodeEnum.PARAM_ERROR,
                    String.format(
                            "paragraphTimestamps[%d].audioTimestamps[%d] start/end 必须为有限数值",
                            rowIndex,
                            segmentIndex
                    )
            );
        }
        if (end <= start) {
            throw new BusinessException(
                    ErrorCodeEnum.PARAM_ERROR,
                    String.format("paragraphTimestamps[%d].audioTimestamps[%d] end 必须大于 start", rowIndex, segmentIndex)
            );
        }
        if (!StringUtils.hasText(segment.getText())) {
            throw new BusinessException(
                    ErrorCodeEnum.PARAM_ERROR,
                    String.format("paragraphTimestamps[%d].audioTimestamps[%d].text 不能为空", rowIndex, segmentIndex)
            );
        }
    }

    private String stripLxTags(String source) {
        if (!StringUtils.hasText(source)) {
            return "";
        }
        return LX_START_TAG_PATTERN.matcher(source).replaceAll("").replace(LX_END_TAG, "");
    }

    /**
     * 时间片匹配策略：先尝试精确匹配，失败后再尝试忽略空白匹配。
     */
    private SegmentMatchRange findSegmentMatchRange(String paragraphPlainText, String segmentText, int cursor) {
        int exactIndex = paragraphPlainText.indexOf(segmentText, cursor);
        if (exactIndex >= 0) {
            return new SegmentMatchRange(exactIndex, exactIndex + segmentText.length());
        }
        return findWhitespaceInsensitiveMatchRange(paragraphPlainText, segmentText, cursor);
    }

    /**
     * 忽略所有空白字符后进行匹配，并通过索引映射还原原文中的真实区间。
     */
    private SegmentMatchRange findWhitespaceInsensitiveMatchRange(
            String paragraphPlainText,
            String segmentText,
            int cursor
    ) {
        StringBuilder normalizedParagraph = new StringBuilder(paragraphPlainText.length());
        List<Integer> normalizedToOriginalIndex = new ArrayList<>(paragraphPlainText.length());
        for (int i = cursor; i < paragraphPlainText.length(); i++) {
            char currentChar = paragraphPlainText.charAt(i);
            if (!isWhitespaceLike(currentChar)) {
                normalizedParagraph.append(currentChar);
                normalizedToOriginalIndex.add(i);
            }
        }

        StringBuilder normalizedSegment = new StringBuilder(segmentText.length());
        for (int i = 0; i < segmentText.length(); i++) {
            char currentChar = segmentText.charAt(i);
            if (!isWhitespaceLike(currentChar)) {
                normalizedSegment.append(currentChar);
            }
        }

        if (normalizedSegment.isEmpty()) {
            return null;
        }

        int normalizedMatchIndex = normalizedParagraph.indexOf(normalizedSegment.toString());
        if (normalizedMatchIndex < 0) {
            return null;
        }

        int start = normalizedToOriginalIndex.get(normalizedMatchIndex);
        int endOriginalIndex = normalizedToOriginalIndex.get(
                normalizedMatchIndex + normalizedSegment.length() - 1
        );
        return new SegmentMatchRange(start, endOriginalIndex + 1);
    }

    private boolean isWhitespaceLike(char currentChar) {
        return Character.isWhitespace(currentChar) || Character.isSpaceChar(currentChar);
    }

    private boolean containsNonWhitespace(String text) {
        for (int i = 0; i < text.length(); i++) {
            if (!isWhitespaceLike(text.charAt(i))) {
                return true;
            }
        }
        return false;
    }

    private AdminArticleAudioTimestampImportVO.WarningItem buildTextMismatchWarning(Integer sortOrder, String message) {
        AdminArticleAudioTimestampImportVO.WarningItem warningItem = new AdminArticleAudioTimestampImportVO.WarningItem();
        warningItem.setSortOrder(sortOrder);
        warningItem.setType(WARNING_TYPE_TEXT_MISMATCH_UNRESOLVED);
        warningItem.setMessage(message);
        return warningItem;
    }

    /**
     * 单段时间轴导入时的段落音频地址规则。
     */
    private String buildParagraphAudioUrl(Long articleId, Integer sortOrder) {
        return String.format(Locale.ROOT, ARTICLE_PARAGRAPH_AUDIO_URL_TEMPLATE, articleId, sortOrder);
    }

    private List<AdminArticleParagraphInsertBO> buildInsertRows(AdminArticleParagraphImportDTO importDTO) {
        List<AdminArticleParagraphInsertBO> insertRows = new ArrayList<>(importDTO.getParagraphs().size());
        for (int index = 0; index < importDTO.getParagraphs().size(); index++) {
            AdminArticleParagraphImportDTO.ParagraphItem paragraph = importDTO.getParagraphs().get(index);
            validateMetadata(paragraph.getMetadata(), index);

            AdminArticleParagraphInsertBO row = new AdminArticleParagraphInsertBO();
            row.setArticleId(importDTO.getArticleId());
            row.setSortOrder(index + 1);
            row.setSectionTitle(normalizeNullable(paragraph.getSectionTitle()));
            row.setEnglishText(paragraph.getEnglishText());
            row.setChineseText(paragraph.getChineseText());
            row.setAudioUrl(normalizeNullable(paragraph.getAudioUrl()));
            row.setMetadataJson(metadataSnakeCaseSerializer.toSnakeCaseJson(paragraph.getMetadata()));
            insertRows.add(row);
        }
        return insertRows;
    }

    /**
     * metadata 可为空；有值时校验核心字段完整性。
     */
    private void validateMetadata(ArticleMetadata metadata, int paragraphIndex) {
        if (metadata == null) {
            return;
        }
        validateLexicalItems(metadata.getLexicalItems(), paragraphIndex);
        validateGrammar(metadata.getGrammar(), paragraphIndex);
    }

    private void validateLexicalItems(List<ArticleMetadata.LexicalItem> lexicalItems, int paragraphIndex) {
        if (lexicalItems == null) {
            return;
        }
        for (int i = 0; i < lexicalItems.size(); i++) {
            ArticleMetadata.LexicalItem item = lexicalItems.get(i);
            if (item == null) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.lexicalItems[%d] 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(item.getTerm())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.lexicalItems[%d].term 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(item.getItemType())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.lexicalItems[%d].itemType 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(item.getTrs())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.lexicalItems[%d].trs 不能为空", paragraphIndex, i)
                );
            }

            String itemType = item.getItemType().trim().toLowerCase(Locale.ROOT);
            if (!ITEM_TYPE_WORD.equals(itemType) && !ITEM_TYPE_PHRASE.equals(itemType)) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.lexicalItems[%d].itemType 仅支持 word 或 phrase", paragraphIndex, i)
                );
            }
            item.setItemType(itemType);
            item.setTerm(item.getTerm().trim());
            item.setTrs(item.getTrs().trim());
            item.setPos(normalizeNullable(item.getPos()));
        }
    }

    private void validateGrammar(List<ArticleMetadata.Grammar> grammarList, int paragraphIndex) {
        if (grammarList == null) {
            return;
        }
        for (int i = 0; i < grammarList.size(); i++) {
            ArticleMetadata.Grammar grammar = grammarList.get(i);
            if (grammar == null) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.grammar[%d] 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(grammar.getTitle())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.grammar[%d].title 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(grammar.getQuote())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.grammar[%d].quote 不能为空", paragraphIndex, i)
                );
            }
            if (!StringUtils.hasText(grammar.getExplanation())) {
                throw new BusinessException(
                        ErrorCodeEnum.ARTICLE_METADATA_INVALID,
                        String.format("paragraphs[%d].metadata.grammar[%d].explanation 不能为空", paragraphIndex, i)
                );
            }
            grammar.setTitle(grammar.getTitle().trim());
            grammar.setQuote(grammar.getQuote().trim());
            grammar.setExplanation(grammar.getExplanation().trim());
        }
    }

    private String normalizeNullable(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static class AudioTimestampImportPrepareResult {
        private final Map<Integer, String> sortOrderToJsonMap;
        private final int correctedParagraphCount;
        private final int correctedSegmentCount;
        private final List<AdminArticleAudioTimestampImportVO.WarningItem> warnings;

        private AudioTimestampImportPrepareResult(
                Map<Integer, String> sortOrderToJsonMap,
                int correctedParagraphCount,
                int correctedSegmentCount,
                List<AdminArticleAudioTimestampImportVO.WarningItem> warnings
        ) {
            this.sortOrderToJsonMap = sortOrderToJsonMap;
            this.correctedParagraphCount = correctedParagraphCount;
            this.correctedSegmentCount = correctedSegmentCount;
            this.warnings = warnings;
        }

        private Map<Integer, String> getSortOrderToJsonMap() {
            return sortOrderToJsonMap;
        }

        private int getCorrectedParagraphCount() {
            return correctedParagraphCount;
        }

        private int getCorrectedSegmentCount() {
            return correctedSegmentCount;
        }

        private List<AdminArticleAudioTimestampImportVO.WarningItem> getWarnings() {
            return warnings;
        }
    }

    private static class TimestampTextCorrectionResult {
        private final List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> segments;
        private final int correctedSegmentCount;
        private final AdminArticleAudioTimestampImportVO.WarningItem warning;

        private TimestampTextCorrectionResult(
                List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> segments,
                int correctedSegmentCount,
                AdminArticleAudioTimestampImportVO.WarningItem warning
        ) {
            this.segments = segments;
            this.correctedSegmentCount = correctedSegmentCount;
            this.warning = warning;
        }

        private static TimestampTextCorrectionResult withCorrection(
                List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> segments,
                int correctedSegmentCount
        ) {
            return new TimestampTextCorrectionResult(segments, correctedSegmentCount, null);
        }

        private static TimestampTextCorrectionResult withWarning(
                List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> segments,
                AdminArticleAudioTimestampImportVO.WarningItem warning
        ) {
            return new TimestampTextCorrectionResult(segments, 0, warning);
        }

        private List<AdminArticleAudioTimestampImportDTO.AudioTimestampItem> getSegments() {
            return segments;
        }

        private int getCorrectedSegmentCount() {
            return correctedSegmentCount;
        }

        private AdminArticleAudioTimestampImportVO.WarningItem getWarning() {
            return warning;
        }
    }

    private static class SegmentMatchRange {
        private final int start;
        private final int endExclusive;

        private SegmentMatchRange(int start, int endExclusive) {
            this.start = start;
            this.endExclusive = endExclusive;
        }

        private int getStart() {
            return start;
        }

        private int getEndExclusive() {
            return endExclusive;
        }
    }
}
