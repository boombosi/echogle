package com.echogle.server.service;

import com.echogle.server.common.PageResult;
import com.echogle.server.dto.*;
import com.echogle.server.vo.UserVocabularyVO;
import com.echogle.server.vo.WordBookVO;

import java.util.List;

public interface WordBookService {



    void createWordBook(AddWordBookDTO addWordBookDTO);

    List<WordBookVO> getWordBookList();

    void updateDefaultWordBook(UpdateDefaultWordBookDTO setDefaultWordBookDTO);

    void updateWordBook(UpdateWordBookDTO updateWordBookDTO);

    void deleteWordBook(DeleteWordBookDTO deleteWordBookDTO);

    PageResult<UserVocabularyVO> getWordBookWords(Long wordBookId, GetWordBookWordsDTO getWordBookWordsDTO);

    void updateWordMasterType(Long wordBookId, UpdateWordMasterTypeDTO updateWordMasterTypeDTO);

    void deleteWord(Long wordBookId, DeleteWordDTO deleteWordDTO);

    UserVocabularyVO checkWordInBook(CheckWordInBookDTO checkWordInBookDTO);

    void addWord(AddWordDTO addWordDTO);

    void updateWordNote(UpdateWordNoteDTO updateWordNoteDTO);
}
