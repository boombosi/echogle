package com.echogle.server.convert;

import com.echogle.server.entity.UserDO;
import com.echogle.server.vo.AuthVO;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserConvert {

    AuthVO toVO(UserDO userDO);
}
