package com.echogle.server.service;

/**
 * 有道词典上游访问客户端。
 */
public interface YoudaoDictClient {

    /**
     * 根据查询词获取上游原始 JSON。
     */
    String queryRaw(String query);
}
