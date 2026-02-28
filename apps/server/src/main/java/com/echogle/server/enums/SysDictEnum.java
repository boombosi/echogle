package com.echogle.server.enums;


public enum SysDictEnum {
    /**
     * 文章难易程度
     */
    ARTICLE_DIFFICULTY("article_difficulty","文章难易程度");
    private final String code;
    private final String desc;
    SysDictEnum(String code,String desc){
        this.code = code;
        this.desc = desc;
    }
    public String getCode(){return this.code;}
    public String getDesc(){return this.desc;}
}
