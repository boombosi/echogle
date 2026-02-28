package com.echogle.server.convert;

import com.echogle.server.entity.UserVocabularyDO;
import com.echogle.server.vo.UserVocabularyVO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface WordBookConvert {

    @Mapping(target = "text", source = "term")
    @Mapping(target = "senses", source = "sense")
    @Mapping(target = "itemType", source = "itemType", qualifiedByName = "itemTypeToString")
    UserVocabularyVO toVO(UserVocabularyDO userVocabularyDO);

    @Named("itemTypeToString")
    default String itemTypeToString(Integer itemType) {
        return Integer.valueOf(1).equals(itemType) ? "word" : "phrase";
    }
}
