package com.echogle.server.service;

import com.echogle.server.vo.DictQueryVO;

public interface DictQueryService {

    DictQueryVO query(String rawQuery);
}
