package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.echogle.server.bo.SenseBO;
import com.echogle.server.bo.WordBookWordCountBO;
import com.echogle.server.common.PageResult;
import com.echogle.server.common.UserContext;
import com.echogle.server.convert.WordBookConvert;
import com.echogle.server.dto.*;
import com.echogle.server.entity.UserVocabularyDO;
import com.echogle.server.entity.UserWordbookDO;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.enums.WordMasterTypeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.mapper.UserVocabularyMapper;
import com.echogle.server.mapper.UserWordBookMapper;
import com.echogle.server.service.WordBookService;

import com.echogle.server.vo.UserVocabularyVO;
import com.echogle.server.vo.WordBookVO;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WordBookServiceImpl implements WordBookService {

    /**
     * 每个用户最多创建的单词本数量
     */
    private static final int MAX_WORD_BOOK_COUNT = 10;
    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_PAGE_SIZE = 20;
    /**
     * 默认单词本
     */
    private static final int DEFAULT_WORD_BOOK = 1;
    private static final int NON_DEFAULT_WORD_BOOK = 0;
    /**
     * 每个单词本最多存储的词条数量
     */
    private static final int MAX_WORD_COUNT_PER_BOOK = 10000;

    private final UserWordBookMapper userWordBookMapper;
    private final UserVocabularyMapper userVocabularyMapper;
    private final WordBookConvert wordBookConvert;

    @Override
    public void createWordBook(AddWordBookDTO addWordBookDTO) {
        Long userId = getCurrentUserId();

        Long wordBookCount = userWordBookMapper.selectCount(
                new LambdaQueryWrapper<UserWordbookDO>().eq(UserWordbookDO::getUserId, userId)
        );
        if (wordBookCount != null && wordBookCount >= MAX_WORD_BOOK_COUNT) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_LIMIT_EXCEEDED);
        }

        UserWordbookDO wordBook = new UserWordbookDO();
        wordBook.setUserId(userId);
        wordBook.setName(addWordBookDTO.getName().trim());
        wordBook.setDescription(normalizeDescription(addWordBookDTO.getDescription()));
        wordBook.setIsDefault(wordBookCount != null && wordBookCount == 0 ? DEFAULT_WORD_BOOK : NON_DEFAULT_WORD_BOOK);

        int inserted = userWordBookMapper.insert(wordBook);
        if (inserted != 1) {
            throw new BusinessException(ErrorCodeEnum.ADD_WORD_BOOK_ERROR);
        }
    }

    @Override
    public List<WordBookVO> getWordBookList() {
        Long userId = getCurrentUserId();

        List<UserWordbookDO> wordBooks = userWordBookMapper.selectList(
                new LambdaQueryWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .orderByDesc(UserWordbookDO::getIsDefault)
                        .orderByDesc(UserWordbookDO::getGmtModified)
                        .orderByDesc(UserWordbookDO::getId)
        );
        if (wordBooks.isEmpty()) {
            return Collections.emptyList();
        }

        Map<Long, Long> totalCountMap = userVocabularyMapper.countWordBookTotals(userId)
                .stream()
                .collect(Collectors.toMap(WordBookWordCountBO::getWordbookId, WordBookWordCountBO::getTotalCount, (a, b) -> a));

        return wordBooks.stream()
                .map(wordBook -> toWordBookVO(wordBook, totalCountMap.getOrDefault(wordBook.getId(), 0L)))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateDefaultWordBook(UpdateDefaultWordBookDTO setDefaultWordBookDTO) {
        Long userId = getCurrentUserId();
        UserWordbookDO targetWordBook = getOwnedWordBookOrThrow(userId, setDefaultWordBookDTO.getWordBookId());
        if (isDefaultWordBook(targetWordBook)) {
            return;
        }

        userWordBookMapper.update(
                null,
                new LambdaUpdateWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .eq(UserWordbookDO::getIsDefault, DEFAULT_WORD_BOOK)
                        .set(UserWordbookDO::getIsDefault, NON_DEFAULT_WORD_BOOK)
        );

        int updated = userWordBookMapper.update(
                null,
                new LambdaUpdateWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .eq(UserWordbookDO::getId, setDefaultWordBookDTO.getWordBookId())
                        .set(UserWordbookDO::getIsDefault, DEFAULT_WORD_BOOK)
        );
        if (updated != 1) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_NOT_FOUND);
        }
    }

    @Override
    public void updateWordBook(UpdateWordBookDTO updateWordBookDTO) {
        Long userId = getCurrentUserId();

        int updated = userWordBookMapper.update(
                null,
                new LambdaUpdateWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .eq(UserWordbookDO::getId, updateWordBookDTO.getWordBookId())
                        .set(UserWordbookDO::getName, updateWordBookDTO.getName().trim())
                        .set(UserWordbookDO::getDescription, normalizeDescription(updateWordBookDTO.getDescription()))
        );
        if (updated != 1) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_NOT_FOUND);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteWordBook(DeleteWordBookDTO deleteWordBookDTO) {
        Long userId = getCurrentUserId();
        UserWordbookDO targetWordBook = getOwnedWordBookOrThrow(userId, deleteWordBookDTO.getWordBookId());
        if (isDefaultWordBook(targetWordBook)) {
            throw new BusinessException(ErrorCodeEnum.DEFAULT_WORD_BOOK_DELETE_FORBIDDEN);
        }
        userVocabularyMapper.delete(
                new LambdaQueryWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, deleteWordBookDTO.getWordBookId())
        );

        int deleted = userWordBookMapper.delete(
                new LambdaQueryWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .eq(UserWordbookDO::getId, deleteWordBookDTO.getWordBookId())
        );
        if (deleted != 1) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_NOT_FOUND);
        }
    }

    @Override
    public PageResult<UserVocabularyVO> getWordBookWords(Long wordBookId, GetWordBookWordsDTO getWordBookWordsDTO) {
        Long userId = getCurrentUserId();
        getOwnedWordBookOrThrow(userId, wordBookId);

        WordMasterTypeEnum masterType = WordMasterTypeEnum.fromCode(getWordBookWordsDTO.getMasteryStatus());
        Page<UserVocabularyDO> page = new Page<>(
                normalizePage(getWordBookWordsDTO.getPage()),
                normalizePageSize(getWordBookWordsDTO.getPageSize())
        );

        IPage<UserVocabularyDO> vocabularyPage = userVocabularyMapper.selectPage(
                page,
                new LambdaQueryWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, wordBookId)
                        .eq(UserVocabularyDO::getIsMastered, masterType.isMastered())
                        .orderByDesc(UserVocabularyDO::getGmtModified)
                        .orderByDesc(UserVocabularyDO::getId)
        );

        List<UserVocabularyVO> vocabularyList = vocabularyPage.getRecords()
                .stream()
                .map(wordBookConvert::toVO)
                .collect(Collectors.toList());

        PageResult<UserVocabularyVO> pageResult = new PageResult<>();
        pageResult.setCurrent(vocabularyPage.getCurrent());
        pageResult.setSize(vocabularyPage.getSize());
        pageResult.setTotal(vocabularyPage.getTotal());
        pageResult.setData(vocabularyList);
        return pageResult;
    }

    @Override
    public void updateWordMasterType(Long wordBookId, UpdateWordMasterTypeDTO updateWordMasterTypeDTO) {
        Long userId = getCurrentUserId();
        getOwnedWordBookOrThrow(userId, wordBookId);

        WordMasterTypeEnum masterType = WordMasterTypeEnum.fromCode(updateWordMasterTypeDTO.getMasteryStatus());
        int updated = userVocabularyMapper.update(
                null,
                new LambdaUpdateWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, wordBookId)
                        .eq(UserVocabularyDO::getId, updateWordMasterTypeDTO.getVocabularyId())
                        .set(UserVocabularyDO::getIsMastered, masterType.isMastered())
        );
        if (updated != 1) {
            throw new BusinessException(ErrorCodeEnum.VOCABULARY_NOT_FOUND);
        }
    }

    @Override
    public void deleteWord(Long wordBookId, DeleteWordDTO deleteWordDTO) {
        Long userId = getCurrentUserId();
        getOwnedWordBookOrThrow(userId, wordBookId);

        int deleted = userVocabularyMapper.delete(
                new LambdaQueryWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, wordBookId)
                        .eq(UserVocabularyDO::getId, deleteWordDTO.getVocabularyId())
        );
        if (deleted != 1) {
            throw new BusinessException(ErrorCodeEnum.VOCABULARY_NOT_FOUND);
        }
    }



    @Override
    public UserVocabularyVO checkWordInBook(CheckWordInBookDTO dto) {
        Long userId = getCurrentUserId();
        LambdaQueryWrapper<UserVocabularyDO> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.select(UserVocabularyDO::getId, UserVocabularyDO::getNote)
                .eq(UserVocabularyDO::getUserId, userId)
                .eq(UserVocabularyDO::getWordbookId, dto.getWordBookId())
                .eq(UserVocabularyDO::getTerm, dto.getTerm());
        UserVocabularyDO vocabulary = userVocabularyMapper.selectOne(queryWrapper);
        if (vocabulary == null) {
            return null;
        }
        return wordBookConvert.toVO(vocabulary);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void addWord(AddWordDTO addWordDTO) {
        Long userId = getCurrentUserId();
        getOwnedWordBookOrThrow(userId, addWordDTO.getWordBookId());

        // 校验词条上限
        Long wordCount = userVocabularyMapper.countByWordBook(userId, addWordDTO.getWordBookId());
        if (wordCount != null && wordCount >= MAX_WORD_COUNT_PER_BOOK) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_WORD_LIMIT_EXCEEDED);
        }

        // 校验重复
        if (hasActiveWordInBook(userId, addWordDTO.getWordBookId(), addWordDTO.getTerm())) {
            throw new BusinessException(ErrorCodeEnum.VOCABULARY_ALREADY_EXISTS);
        }

        String normalizedNote = normalizeNote(addWordDTO.getNote());
        List<SenseBO> resolvedSenses = resolveSenses(addWordDTO);
        UserVocabularyDO deletedVocabulary = userVocabularyMapper.selectDeletedByTerm(
                userId,
                addWordDTO.getWordBookId(),
                addWordDTO.getTerm()
        );
        if (deletedVocabulary != null) {
            try {
                int restored = userVocabularyMapper.restoreDeletedWord(
                        deletedVocabulary.getId(),
                        addWordDTO.getItemType(),
                        addWordDTO.getUkPhonetic(),
                        addWordDTO.getUsPhonetic(),
                        addWordDTO.getUkAudioUrl(),
                        addWordDTO.getUsAudioUrl(),
                        resolvedSenses,
                        normalizedNote
                );
                if (restored == 1) {
                    return;
                }
            } catch (DuplicateKeyException e) {
                throw new BusinessException(ErrorCodeEnum.VOCABULARY_ALREADY_EXISTS);
            }

            if (hasActiveWordInBook(userId, addWordDTO.getWordBookId(), addWordDTO.getTerm())) {
                throw new BusinessException(ErrorCodeEnum.VOCABULARY_ALREADY_EXISTS);
            }
        }

        UserVocabularyDO vocabulary = buildVocabularyForInsert(userId, addWordDTO, resolvedSenses, normalizedNote);
        try {
            userVocabularyMapper.insert(vocabulary);
        } catch (DuplicateKeyException e) {
            throw new BusinessException(ErrorCodeEnum.VOCABULARY_ALREADY_EXISTS);
        }
    }

    @Override
    public void updateWordNote(UpdateWordNoteDTO updateWordNoteDTO) {
        Long userId = getCurrentUserId();
        int updated = userVocabularyMapper.update(
                null,
                new LambdaUpdateWrapper<UserVocabularyDO>()
                        .set(UserVocabularyDO::getNote, normalizeNote(updateWordNoteDTO.getNote()))
                        .eq(UserVocabularyDO::getId, updateWordNoteDTO.getId())
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, updateWordNoteDTO.getWordBookId())
        );
        if (updated != 1) {
            throw new BusinessException(ErrorCodeEnum.UPDATE_WORD_NOTE_FAILED);
        }
    }

    private WordBookVO toWordBookVO(UserWordbookDO wordBook, Long totalCount) {
        WordBookVO vo = new WordBookVO();
        vo.setId(wordBook.getId());
        vo.setName(wordBook.getName());
        vo.setDescription(wordBook.getDescription());
        vo.setIsDefault(isDefaultWordBook(wordBook));
        vo.setTotalCount(safeCountToInt(totalCount));
        return vo;
    }

    /**
     * 根据单词本id校验单词本是否属于用户
     * @param userId
     * @param wordBookId
     * @return
     */
    private UserWordbookDO getOwnedWordBookOrThrow(Long userId, Long wordBookId) {
        UserWordbookDO wordBook = userWordBookMapper.selectOne(
                new LambdaQueryWrapper<UserWordbookDO>()
                        .eq(UserWordbookDO::getUserId, userId)
                        .eq(UserWordbookDO::getId, wordBookId)
        );
        if (wordBook == null) {
            throw new BusinessException(ErrorCodeEnum.WORD_BOOK_NOT_FOUND);
        }
        return wordBook;
    }

    private Long getCurrentUserId() {
        Long userId = UserContext.getUserId();
        if (userId == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }
        return userId;
    }

    /**
     * 是否是默认单词本
     * @param wordBook
     * @return
     */
    private boolean isDefaultWordBook(UserWordbookDO wordBook) {
        return Objects.equals(wordBook.getIsDefault(), DEFAULT_WORD_BOOK);
    }

    private String normalizeDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private long normalizePage(Integer page) {
        if (page == null || page < 1) {
            return DEFAULT_PAGE;
        }
        return page;
    }

    private long normalizePageSize(Integer pageSize) {
        if (pageSize == null || pageSize < 1) {
            return DEFAULT_PAGE_SIZE;
        }
        return pageSize;
    }

    private int safeCountToInt(Long totalCount) {
        if (totalCount == null) {
            return 0;
        }
        if (totalCount > Integer.MAX_VALUE) {
            return Integer.MAX_VALUE;
        }
        return totalCount.intValue();
    }

    /**
     * 判断单词本中是否已存在未删除词条。
     */
    private boolean hasActiveWordInBook(Long userId, Long wordBookId, String term) {
        Long existCount = userVocabularyMapper.selectCount(
                new LambdaQueryWrapper<UserVocabularyDO>()
                        .eq(UserVocabularyDO::getUserId, userId)
                        .eq(UserVocabularyDO::getWordbookId, wordBookId)
                        .eq(UserVocabularyDO::getTerm, term)
        );
        return existCount != null && existCount > 0;
    }

    /**
     * 构建新增词条对象，保持新增与恢复路径字段规则一致。
     */
    private UserVocabularyDO buildVocabularyForInsert(
            Long userId,
            AddWordDTO addWordDTO,
            List<SenseBO> resolvedSenses,
            String normalizedNote
    ) {
        UserVocabularyDO vocabulary = new UserVocabularyDO();
        vocabulary.setUserId(userId);
        vocabulary.setWordbookId(addWordDTO.getWordBookId());
        vocabulary.setTerm(addWordDTO.getTerm());
        vocabulary.setItemType(addWordDTO.getItemType());
        vocabulary.setUsPhonetic(addWordDTO.getUsPhonetic());
        vocabulary.setUkPhonetic(addWordDTO.getUkPhonetic());
        vocabulary.setUsAudioUrl(addWordDTO.getUsAudioUrl());
        vocabulary.setUkAudioUrl(addWordDTO.getUkAudioUrl());
        vocabulary.setSense(resolvedSenses);
        vocabulary.setNote(normalizedNote);
        vocabulary.setIsMastered(false);
        return vocabulary;
    }

    /**
     * 统一释义入库规则：词典释义优先；缺失时使用上下文兜底；都缺失时返回空列表。
     */
    private List<SenseBO> resolveSenses(AddWordDTO addWordDTO) {
        List<SenseBO> normalizedDictionarySenses = normalizeDictionarySenses(addWordDTO.getSenses());
        if (!normalizedDictionarySenses.isEmpty()) {
            return normalizedDictionarySenses;
        }

        SenseBO contextSense = buildContextFallbackSense(addWordDTO.getContextPos(), addWordDTO.getContextTrs());
        if (contextSense != null) {
            return List.of(contextSense);
        }
        return Collections.emptyList();
    }

    /**
     * 只保留可用词典释义：trs 非空；pos 允许为空。
     */
    private List<SenseBO> normalizeDictionarySenses(List<SenseBO> senses) {
        if (senses == null || senses.isEmpty()) {
            return Collections.emptyList();
        }

        List<SenseBO> normalized = senses.stream()
                .filter(Objects::nonNull)
                .map(this::normalizeSense)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        if (normalized.isEmpty()) {
            return Collections.emptyList();
        }
        return normalized;
    }

    /**
     * 词典释义归一化：trs 为空视为无效释义。
     */
    private SenseBO normalizeSense(SenseBO sourceSense) {
        String normalizedTrs = normalizeOptionalText(sourceSense.getTrs());
        if (normalizedTrs == null) {
            return null;
        }
        SenseBO normalizedSense = new SenseBO();
        normalizedSense.setPos(normalizeOptionalText(sourceSense.getPos()));
        normalizedSense.setTrs(normalizedTrs);
        return normalizedSense;
    }

    /**
     * 构建上下文兜底释义；若上下文译文为空则不生成。
     */
    private SenseBO buildContextFallbackSense(String contextPos, String contextTrs) {
        String normalizedContextTrs = normalizeOptionalText(contextTrs);
        if (normalizedContextTrs == null) {
            return null;
        }
        SenseBO contextSense = new SenseBO();
        contextSense.setPos(normalizeOptionalText(contextPos));
        contextSense.setTrs(normalizedContextTrs);
        return contextSense;
    }

    /**
     * 通用文本归一：null 或空白都视为无值。
     */
    private String normalizeOptionalText(String text) {
        if (text == null) {
            return null;
        }
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /**
     * 统一笔记入库规则：null 或空白内容视为未填写，统一存储为 null。
     */
    private String normalizeNote(String note) {
        if (note == null) {
            return null;
        }
        return note.trim().isEmpty() ? null : note;
    }
}
