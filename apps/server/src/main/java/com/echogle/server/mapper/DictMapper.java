package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.echogle.server.entity.DictDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface DictMapper extends BaseMapper<DictDO> {
}
