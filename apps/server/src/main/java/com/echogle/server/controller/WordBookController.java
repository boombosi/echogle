package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.common.PageResult;
import com.echogle.server.dto.*;
import com.echogle.server.service.WordBookService;
import com.echogle.server.vo.UserVocabularyVO;
import com.echogle.server.vo.WordBookVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/word-books")
@RequiredArgsConstructor
public class WordBookController {

    private final WordBookService wordBookService;

    @GetMapping("/list")
    public ApiResponse<List<WordBookVO>> wordBookList() {
        return ApiResponse.success(wordBookService.getWordBookList());
    }

    @PostMapping("/add")
    public ApiResponse<Void> createWordBook(@Valid @RequestBody AddWordBookDTO addWordBookDTO) {
        wordBookService.createWordBook(addWordBookDTO);
        return ApiResponse.success();
    }

    @PostMapping("/default")
    public ApiResponse<Void> updateDefaultWordBook(@Valid @RequestBody UpdateDefaultWordBookDTO setDefaultWordBookDTO) {
        wordBookService.updateDefaultWordBook(setDefaultWordBookDTO);
        return ApiResponse.success();
    }

    @PostMapping("/update")
    public ApiResponse<Void> updateWordBook(@Valid @RequestBody UpdateWordBookDTO updateWordBookDTO) {
        wordBookService.updateWordBook(updateWordBookDTO);
        return ApiResponse.success();
    }

    @PostMapping("/delete")
    public ApiResponse<Void> deleteWordBook(@Valid @RequestBody DeleteWordBookDTO deleteWordBookDTO) {
        wordBookService.deleteWordBook(deleteWordBookDTO);
        return ApiResponse.success();
    }

    /**
     * 检查单词是否在指定单词本中，返回 id 和笔记
     */
    @PostMapping("/words/check")
    public ApiResponse<UserVocabularyVO> checkWordInBook(@Valid @RequestBody CheckWordInBookDTO checkWordInBookDTO) {
        return ApiResponse.success(wordBookService.checkWordInBook(checkWordInBookDTO));
    }

    /**
     * 向单词本中添加单词
     */
    @PostMapping("/words/add")
    public ApiResponse<Void> addWord(@Valid @RequestBody AddWordDTO addWordDTO) {
        wordBookService.addWord(addWordDTO);
        return ApiResponse.success();
    }

    /**
     * 更新笔记
     */
    @PostMapping("/words/note/update")
    public ApiResponse<Void> updateWordNote(@Valid @RequestBody UpdateWordNoteDTO updateWordNoteDTO) {
        wordBookService.updateWordNote(updateWordNoteDTO);
        return ApiResponse.success();
    }

    @PostMapping("/{wordBookId}/words/page")
    public ApiResponse<PageResult<UserVocabularyVO>> getWordBookWords(
            @PathVariable("wordBookId") Long wordBookId,
            @Valid @RequestBody GetWordBookWordsDTO getWordBookWordsDTO
    ) {
        return ApiResponse.success(wordBookService.getWordBookWords(wordBookId, getWordBookWordsDTO));
    }

    @PostMapping("/{wordBookId}/words/master")
    public ApiResponse<Void> updateWordMasterType(
            @PathVariable("wordBookId") Long wordBookId,
            @Valid @RequestBody UpdateWordMasterTypeDTO updateWordMasterTypeDTO
    ) {
        wordBookService.updateWordMasterType(wordBookId, updateWordMasterTypeDTO);
        return ApiResponse.success();
    }

    @PostMapping("/{wordBookId}/words/delete")
    public ApiResponse<Void> deleteWord(
            @PathVariable("wordBookId") Long wordBookId,
            @Valid @RequestBody DeleteWordDTO deleteWordDTO
    ) {
        wordBookService.deleteWord(wordBookId, deleteWordDTO);
        return ApiResponse.success();
    }
}
