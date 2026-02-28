package com.echogle.server.enums;

/**
 * 文章难度枚举
 */
public enum ArticleDifficultyEnum {
  ALL("all","所有难度"),
    BEGINNER("beginner","初级"),
    INTERMEDIATE("intermediate","中级"),
    ADVANCED("advanced","高级");
  private final String code;
  private final String desc;
  ArticleDifficultyEnum(String code, String desc) {
      this.code = code;
      this.desc = desc;
  }
  public String getCode() {return code;}
    public String getDesc() {return desc;}
}
