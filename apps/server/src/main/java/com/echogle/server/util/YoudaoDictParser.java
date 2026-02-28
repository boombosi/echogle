package com.echogle.server.util;

import com.echogle.server.bo.SenseBO;
import com.echogle.server.bo.WordFormBO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 有道词典 JSON 解析工具。
 */
public final class YoudaoDictParser {

    private static final ObjectMapper OBJECT_MAPPER = JsonMapper.builder().build();
    private static final Pattern POS_PATTERN = Pattern.compile("^([a-z]{1,8}\\.)\\s*(.+)$", Pattern.CASE_INSENSITIVE);
    private static final String DEFAULT_VOICE_BASE_URL = "https://dict.youdao.com/dictvoice?audio=";
    private static final int TYPE_WORD = 1;
    private static final int TYPE_PHRASE = 2;

    private YoudaoDictParser() {
    }

    public static ParseResult parse(String rawJson, int type, String voiceBaseUrl) throws IOException {
        JsonNode root = OBJECT_MAPPER.readTree(rawJson);
        JsonNode simpleWord = firstWordNode(root.path("simple").path("word"));
        JsonNode ecWord = firstWordNode(root.path("ec").path("word"));

        String ukPhonetic = firstNonBlank(readText(simpleWord, "ukphone"), readText(ecWord, "ukphone"));
        String usPhonetic = firstNonBlank(readText(simpleWord, "usphone"), readText(ecWord, "usphone"));
        String ukAudioUrl = buildSpeechUrl(
                firstNonBlank(readText(simpleWord, "ukspeech"), readText(ecWord, "ukspeech")),
                voiceBaseUrl
        );
        String usAudioUrl = buildSpeechUrl(
                firstNonBlank(readText(simpleWord, "usspeech"), readText(ecWord, "usspeech")),
                voiceBaseUrl
        );

        JsonNode trsNode = ecWord == null ? null : ecWord.path("trs");
        List<String> rawMeanings = extractMeaningTexts(trsNode);
        List<SenseBO> senses = buildSenses(rawMeanings, type);

        if (senses.isEmpty()) {
            return ParseResult.noResult(ukPhonetic, usPhonetic, ukAudioUrl, usAudioUrl);
        }

        JsonNode wfsNode = ecWord == null ? null : ecWord.path("wfs");
        List<WordFormBO> wordForms = buildWordForms(wfsNode, type);
        return ParseResult.withResult(ukPhonetic, usPhonetic, ukAudioUrl, usAudioUrl, senses, wordForms);
    }

    private static JsonNode firstWordNode(JsonNode wordArrayNode) {
        if (wordArrayNode != null && wordArrayNode.isArray() && !wordArrayNode.isEmpty()) {
            return wordArrayNode.get(0);
        }
        return null;
    }

    private static String readText(JsonNode node, String fieldName) {
        if (node == null || node.isMissingNode()) {
            return null;
        }
        JsonNode target = node.path(fieldName);
        if (target.isMissingNode() || target.isNull()) {
            return null;
        }
        String value = target.asText(null);
        if (!StringUtils.hasText(value)) {
            return null;
        }
        return value.trim();
    }

    private static String firstNonBlank(String first, String second) {
        return StringUtils.hasText(first) ? first : second;
    }

    private static String buildSpeechUrl(String rawSpeech, String voiceBaseUrl) {
        if (!StringUtils.hasText(rawSpeech)) {
            return null;
        }
        if (rawSpeech.startsWith("http://") || rawSpeech.startsWith("https://")) {
            return rawSpeech;
        }
        String baseUrl = StringUtils.hasText(voiceBaseUrl) ? voiceBaseUrl : DEFAULT_VOICE_BASE_URL;
        return baseUrl + rawSpeech;
    }

    private static List<String> extractMeaningTexts(JsonNode trsNode) {
        List<String> meanings = new ArrayList<>();
        if (trsNode == null || !trsNode.isArray()) {
            return meanings;
        }

        for (JsonNode trsItem : trsNode) {
            JsonNode trArray = trsItem.path("tr");
            if (!trArray.isArray()) {
                continue;
            }

            for (JsonNode trItem : trArray) {
                JsonNode iNode = trItem.path("l").path("i");
                if (iNode.isArray()) {
                    for (JsonNode iValue : iNode) {
                        appendMeaning(meanings, iValue.asText(null));
                    }
                    continue;
                }
                appendMeaning(meanings, iNode.asText(null));
            }
        }
        return meanings;
    }

    private static void appendMeaning(List<String> meanings, String value) {
        if (!StringUtils.hasText(value)) {
            return;
        }
        String trimmed = value.trim();
        if (!trimmed.isEmpty()) {
            meanings.add(trimmed);
        }
    }

    private static List<SenseBO> buildSenses(List<String> rawMeanings, int type) {
        if (rawMeanings.isEmpty()) {
            return List.of();
        }
        if (type == TYPE_PHRASE) {
            return buildPhraseSenses(rawMeanings);
        }
        return buildWordSenses(rawMeanings);
    }

    private static List<SenseBO> buildWordSenses(List<String> rawMeanings) {
        Map<String, LinkedHashSet<String>> grouped = new LinkedHashMap<>();
        for (String meaning : rawMeanings) {
            Matcher matcher = POS_PATTERN.matcher(meaning);
            String partOfSpeech = "";
            String content = meaning;
            if (matcher.matches()) {
                partOfSpeech = matcher.group(1).toLowerCase();
                content = matcher.group(2);
            }

            if (!StringUtils.hasText(content)) {
                continue;
            }
            grouped.computeIfAbsent(partOfSpeech, key -> new LinkedHashSet<>()).add(content.trim());
        }

        List<SenseBO> result = new ArrayList<>();
        for (Map.Entry<String, LinkedHashSet<String>> entry : grouped.entrySet()) {
            if (entry.getValue().isEmpty()) {
                continue;
            }
            SenseBO sense = new SenseBO();
            sense.setPos(entry.getKey());
            sense.setTrs(String.join("；", entry.getValue()));
            result.add(sense);
        }
        return result;
    }

    private static List<SenseBO> buildPhraseSenses(List<String> rawMeanings) {
        LinkedHashSet<String> deduplicated = new LinkedHashSet<>();
        for (String meaning : rawMeanings) {
            if (StringUtils.hasText(meaning)) {
                deduplicated.add(meaning.trim());
            }
        }

        if (deduplicated.isEmpty()) {
            return List.of();
        }

        List<SenseBO> result = new ArrayList<>();
        for (String translation : deduplicated) {
            SenseBO sense = new SenseBO();
            sense.setPos("");
            sense.setTrs(translation);
            result.add(sense);
        }
        return result;
    }

    private static List<WordFormBO> buildWordForms(JsonNode wfsNode, int type) {
        if (type != TYPE_WORD || wfsNode == null || !wfsNode.isArray()) {
            return List.of();
        }

        List<WordFormBO> wordForms = new ArrayList<>();
        for (JsonNode wfsItem : wfsNode) {
            JsonNode wf = wfsItem.path("wf");
            String name = wf.path("name").asText(null);
            String value = wf.path("value").asText(null);
            if (!StringUtils.hasText(name) || !StringUtils.hasText(value)) {
                continue;
            }

            WordFormBO item = new WordFormBO();
            item.setName(name.trim());
            item.setValue(value.trim());
            wordForms.add(item);
        }
        return wordForms;
    }

    public static class ParseResult {
        private final boolean hasResult;
        private final String ukPhonetic;
        private final String usPhonetic;
        private final String ukAudioUrl;
        private final String usAudioUrl;
        private final List<SenseBO> senses;
        private final List<WordFormBO> wordForms;

        private ParseResult(
                boolean hasResult,
                String ukPhonetic,
                String usPhonetic,
                String ukAudioUrl,
                String usAudioUrl,
                List<SenseBO> senses,
                List<WordFormBO> wordForms
        ) {
            this.hasResult = hasResult;
            this.ukPhonetic = ukPhonetic;
            this.usPhonetic = usPhonetic;
            this.ukAudioUrl = ukAudioUrl;
            this.usAudioUrl = usAudioUrl;
            this.senses = senses;
            this.wordForms = wordForms;
        }

        public static ParseResult noResult(String ukPhonetic, String usPhonetic, String ukAudioUrl, String usAudioUrl) {
            return new ParseResult(false, ukPhonetic, usPhonetic, ukAudioUrl, usAudioUrl, List.of(), List.of());
        }

        public static ParseResult withResult(
                String ukPhonetic,
                String usPhonetic,
                String ukAudioUrl,
                String usAudioUrl,
                List<SenseBO> senses,
                List<WordFormBO> wordForms
        ) {
            return new ParseResult(true, ukPhonetic, usPhonetic, ukAudioUrl, usAudioUrl, senses, wordForms);
        }

        public boolean hasResult() {
            return hasResult;
        }

        public String getUkPhonetic() {
            return ukPhonetic;
        }

        public String getUsPhonetic() {
            return usPhonetic;
        }

        public String getUkAudioUrl() {
            return ukAudioUrl;
        }

        public String getUsAudioUrl() {
            return usAudioUrl;
        }

        public List<SenseBO> getSenses() {
            return senses;
        }

        public List<WordFormBO> getWordForms() {
            return wordForms;
        }
    }
}
