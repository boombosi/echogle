package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.echogle.server.bo.SysDictQueryBO;
import com.echogle.server.entity.SysDictDO;
import com.echogle.server.mapper.SysDictMapper;
import com.echogle.server.service.SysDictService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SysDictServiceImpl extends ServiceImpl<SysDictMapper, SysDictDO> implements SysDictService {
    @Override
    public List<SysDictDO> list(SysDictQueryBO queryBO) {
        LambdaQueryWrapper<SysDictDO> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.select(SysDictDO::getDictKey,SysDictDO::getDictValue);
        queryWrapper.eq(SysDictDO::getType,queryBO.getType()).orderByAsc(SysDictDO::getSortOrder);
        return this.list(queryWrapper);
    }
}
