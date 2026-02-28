package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.echogle.server.config.properties.YoudaoDictProperties;
import com.echogle.server.entity.DictDO;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.mapper.DictMapper;
import com.echogle.server.service.DictQueryService;
import com.echogle.server.service.YoudaoDictClient;
import com.echogle.server.util.DictQueryNormalizer;
import com.echogle.server.util.YoudaoDictParser;
import com.echogle.server.vo.DictQueryVO;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.util.List;


/**
 * 词典查询服务：
 * 1. 优先查询本地缓存；
 * 2. 未命中时回源有道；
 * 3. 回源有结果则落库。
 */
@Service
@RequiredArgsConstructor
public class DictQueryServiceImpl implements DictQueryService {

    private static final int TYPE_WORD = 1;
    private static final int TYPE_PHRASE = 2;

    private final DictMapper dictMapper;
    private final YoudaoDictClient youdaoDictClient;
    private final YoudaoDictProperties youdaoDictProperties;

    @Override
    public DictQueryVO query(String rawQuery) {
        String query = DictQueryNormalizer.normalize(rawQuery);
        if (!StringUtils.hasText(query)) {
            throw new BusinessException(ErrorCodeEnum.PARAM_ERROR, "q 不能为空");
        }

        int type = detectType(query);
        DictDO cached = selectByQuery(query);
        if (cached != null) {
            return toQueryVO(cached);
        }

        String rawJson;
        try {
            rawJson = youdaoDictClient.queryRaw(query);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(ErrorCodeEnum.DICT_UPSTREAM_ERROR);
        }

        YoudaoDictParser.ParseResult parseResult = parseYoudaoResponse(rawJson, type);
        DictQueryVO response = buildQueryVO(query, type, parseResult);
        if (!parseResult.hasResult()) {
            return response;
        }

        DictQueryVO duplicateResponse = insertOrReturnExisting(query, type, rawJson, parseResult);
        return duplicateResponse == null ? response : duplicateResponse;
    }

    private int detectType(String normalizedQuery) {
        return normalizedQuery.contains(" ") ? TYPE_PHRASE : TYPE_WORD;
    }

    private String toItemType(Integer type) {
        return TYPE_PHRASE == type ? "phrase" : "word";
    }

    private DictDO selectByQuery(String query) {
        return dictMapper.selectOne(
                new LambdaQueryWrapper<DictDO>()
                        .eq(DictDO::getQuery, query)
                        .last("limit 1")
        );
    }

    private YoudaoDictParser.ParseResult parseYoudaoResponse(String rawJson, int type) {
        try {
            return YoudaoDictParser.parse(rawJson, type, youdaoDictProperties.getVoiceBaseUrl());
        } catch (IOException e) {
            throw new BusinessException(ErrorCodeEnum.DICT_UPSTREAM_ERROR);
        }
    }

    /**
     * 并发场景下 unique key 冲突后回查已有记录，避免可恢复错误直接返回 500。
     */
    private DictQueryVO insertOrReturnExisting(
            String query,
            int type,
            String rawJson,
            YoudaoDictParser.ParseResult parseResult
    ) {
        DictDO toSave = new DictDO();
        toSave.setQuery(query);
        toSave.setType(type);
        toSave.setRawJson(rawJson);
        toSave.setUkPhonetic(parseResult.getUkPhonetic());
        toSave.setUsPhonetic(parseResult.getUsPhonetic());
        toSave.setUkAudioUrl(parseResult.getUkAudioUrl());
        toSave.setUsAudioUrl(parseResult.getUsAudioUrl());
        toSave.setSense(parseResult.getSenses());
        toSave.setWordForm(parseResult.getWordForms());

        try {
            dictMapper.insert(toSave);
            return null;
        } catch (DataIntegrityViolationException e) {
            DictDO existing = selectByQuery(query);
            if (existing != null) {
                return toQueryVO(existing);
            }
            throw e;
        }
    }

    private DictQueryVO buildQueryVO(String query, int type, YoudaoDictParser.ParseResult parseResult) {
        DictQueryVO vo = new DictQueryVO();
        vo.setQuery(query);
        vo.setItemType(toItemType(type));
        vo.setHasResult(parseResult.hasResult());
        vo.setPhonetics(buildPhonetics(type, parseResult.getUkPhonetic(), parseResult.getUsPhonetic(),
                parseResult.getUkAudioUrl(), parseResult.getUsAudioUrl()));
        vo.setSenses(parseResult.getSenses());
        vo.setWordForms(type == TYPE_WORD ? parseResult.getWordForms() : List.of());
        return vo;
    }

    private DictQueryVO toQueryVO(DictDO dictDO) {
        int type = dictDO.getType() == null ? TYPE_WORD : dictDO.getType();
        DictQueryVO vo = new DictQueryVO();
        vo.setQuery(dictDO.getQuery());
        vo.setItemType(toItemType(type));
        vo.setHasResult(Boolean.TRUE);
        vo.setPhonetics(buildPhonetics(type, dictDO.getUkPhonetic(), dictDO.getUsPhonetic(),
                dictDO.getUkAudioUrl(), dictDO.getUsAudioUrl()));
        vo.setSenses(dictDO.getSense() != null ? dictDO.getSense() : List.of());
        vo.setWordForms(type == TYPE_WORD ? (dictDO.getWordForm() != null ? dictDO.getWordForm() : List.of()) : List.of());
        return vo;
    }

    private DictQueryVO.Phonetics buildPhonetics(
            int type,
            String ukPhonetic,
            String usPhonetic,
            String ukAudioUrl,
            String usAudioUrl
    ) {
        if (type == TYPE_PHRASE) {
            return null;
        }

        DictQueryVO.Phonetic uk = buildPhonetic(ukPhonetic, ukAudioUrl);
        DictQueryVO.Phonetic us = buildPhonetic(usPhonetic, usAudioUrl);
        if (uk == null && us == null) {
            return null;
        }

        DictQueryVO.Phonetics phonetics = new DictQueryVO.Phonetics();
        phonetics.setUk(uk);
        phonetics.setUs(us);
        return phonetics;
    }

    private DictQueryVO.Phonetic buildPhonetic(String symbol, String audioUrl) {
        if (!StringUtils.hasText(symbol) && !StringUtils.hasText(audioUrl)) {
            return null;
        }
        DictQueryVO.Phonetic phonetic = new DictQueryVO.Phonetic();
        phonetic.setSymbol(StringUtils.hasText(symbol) ? symbol : null);
        phonetic.setAudioUrl(StringUtils.hasText(audioUrl) ? audioUrl : null);
        return phonetic;
    }
}
