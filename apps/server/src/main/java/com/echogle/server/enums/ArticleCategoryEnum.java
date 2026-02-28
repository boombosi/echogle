package com.echogle.server.enums;

public enum ArticleCategoryEnum {
    ALL("all","全部"),
    NEWS("news","时事"),
    TECH("tech","科技"),
    BUSINESS("business","商业"),
    CULTURE("culture","人文"),
    LIFE("life","生活"),
    NATURE("nature","自然");
    private final String code;
    private final String desc;
    ArticleCategoryEnum(String code,String desc){
        this.code=code;
        this.desc=desc;
    }
    public String getCode(){return this.code;}
    public String getDesc(){return this.desc;}

}
