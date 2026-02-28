package com.echogle.server.bo;

import lombok.Data;

/**
 * 单条释义
 */
@Data
public class SenseBO {

    /**
     * 词性
     */
    private String pos;

    /**
     * 释义
     */
    private String trs;
}
