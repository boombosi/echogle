package com.echogle.server.bo;

import lombok.Data;

/**
 * 词形变化业务对象。
 */
@Data
public class WordFormBO {
    /** 词形名称 */
    private String name;
    /** 词形取值 */
    private String value;
}
