package com.echogle.server.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 全局错误码枚举。
 */
@Getter
@AllArgsConstructor
public enum ErrorCodeEnum {

    // 通用错误
    SUCCESS(0, "成功"),
    SYSTEM_ERROR(500, "系统繁忙，请稍后重试"),
    PARAM_ERROR(400, "参数错误"),
    UNAUTHORIZED(401, "未登录或 Token 已失效"),
    FORBIDDEN(403, "无权限访问"),

    // 用户认证业务
    CODE_SEND_TOO_FAST(10001, "验证码发送过于频繁，请稍后再试"),
    CODE_SEND_FAIL(10002, "验证码发送失败，请检查邮箱地址"),
    CODE_ERROR(10003, "验证码错误或已失效"),
    USER_EXIST(10004, "该邮箱已注册"),
    USER_NOT_EXIST(10005, "用户不存在"),
    PASSWORD_ERROR(10006, "密码错误"),

    // 单词本业务
    ADD_WORD_BOOK_ERROR(101001, "创建单词本失败"),
    WORD_BOOK_LIMIT_EXCEEDED(101002, "每个用户最多创建 10 个单词本"),
    WORD_BOOK_NOT_FOUND(101003, "单词本不存在"),
    DEFAULT_WORD_BOOK_DELETE_FORBIDDEN(101004, "默认单词本不可删除"),
    WORD_MASTER_TYPE_INVALID(101006, "掌握类型仅支持 mastered 或 unmastered"),
    VOCABULARY_NOT_FOUND(101007, "词汇不存在"),
    VOCABULARY_ALREADY_EXISTS(101008, "该单词已在此单词本中"),
    WORD_BOOK_WORD_LIMIT_EXCEEDED(101009, "单词本词条数量已达上限（10000）"),
    UPDATE_WORD_NOTE_FAILED(101010, "更新笔记失败"),

    // 词典业务
    DICT_UPSTREAM_ERROR(102001, "词典服务暂不可用，请稍后重试"),

    // 学习数据业务
    LEARNING_SOURCE_TYPE_INVALID(103001, "学习来源类型仅支持 article 或 wordbook"),

    // 文章导入业务
    ARTICLE_NOT_FOUND(104001, "文章不存在"),
    ARTICLE_PARAGRAPH_ALREADY_EXISTS(104002, "该文章已存在段落，禁止重复导入"),
    ARTICLE_PARAGRAPH_IMPORT_FAILED(104003, "文章段落导入失败"),
    ARTICLE_METADATA_INVALID(104004, "段落 metadata 数据不合法"),
    ARTICLE_PARAGRAPH_NOT_FOUND(104005, "该文章无可导入时间轴的段落"),
    ARTICLE_AUDIO_TIMESTAMP_ALREADY_EXISTS(104006, "该文章已存在音频时间轴，禁止重复导入"),
    ARTICLE_AUDIO_TIMESTAMP_IMPORT_FAILED(104007, "音频时间轴导入失败"),
    ARTICLE_AUDIO_TIMESTAMP_COUNT_MISMATCH(104008, "音频时间轴数量与段落数量不一致");

    private final Integer code;
    private final String message;
}
