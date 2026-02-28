package com.echogle.server.service;



import com.echogle.server.bo.SysDictQueryBO;
import com.echogle.server.entity.SysDictDO;

import java.util.List;

public interface SysDictService {
    public List<SysDictDO> list(SysDictQueryBO queryBO);
}
