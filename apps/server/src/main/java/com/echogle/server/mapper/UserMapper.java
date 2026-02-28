package com.echogle.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.echogle.server.entity.UserDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<UserDO> {
}
