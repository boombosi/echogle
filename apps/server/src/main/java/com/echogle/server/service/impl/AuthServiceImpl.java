package com.echogle.server.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.echogle.server.component.VerificationCodeManager;
import com.echogle.server.convert.UserConvert;
import com.echogle.server.dto.LoginDTO;
import com.echogle.server.dto.RegisterDTO;
import com.echogle.server.dto.ResetPasswordDTO;
import com.echogle.server.dto.SendCodeDTO;
import com.echogle.server.entity.UserDO;
import com.echogle.server.enums.CodeSceneEnum;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.mapper.UserMapper;
import com.echogle.server.service.AuthService;
import com.echogle.server.util.JwtUtil;
import com.echogle.server.util.PasswordUtil;
import com.echogle.server.vo.AuthVO;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.echogle.server.util.EmailUtil.normalizeEmail;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl extends ServiceImpl<UserMapper, UserDO> implements AuthService {

    private final VerificationCodeManager verificationCodeManager;
    private final JwtUtil jwtUtil;
    private final UserConvert userConvert;

    @Override
    public AuthVO login(LoginDTO loginDTO) {
        String email = normalizeEmail(loginDTO.getEmail());
        UserDO userDO = getUserByEmail(email);

        if (userDO == null) {
            throw new BusinessException(ErrorCodeEnum.USER_NOT_EXIST);
        }

        if (Integer.valueOf(0).equals(userDO.getStatus())) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED, "账号已被封禁");
        }

        if (!PasswordUtil.checkPassword(loginDTO.getPassword(), userDO.getPassword())) {
            throw new BusinessException(ErrorCodeEnum.PASSWORD_ERROR);
        }

        String token = jwtUtil.createToken(userDO.getId(), userDO.getEmail());
        AuthVO loginVO = userConvert.toVO(userDO);
        loginVO.setToken(token);
        return loginVO;
    }

    @Override
    public void sendCode(SendCodeDTO sendCodeDTO) {
        String email = normalizeEmail(sendCodeDTO.getEmail());
        CodeSceneEnum type=CodeSceneEnum.fromCode(sendCodeDTO.getType());
        verificationCodeManager.sendCode(email, type);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AuthVO signUp(RegisterDTO signUpDTO) {
        String email = normalizeEmail(signUpDTO.getEmail());

        if (!verificationCodeManager.validateCode(email, CodeSceneEnum.REGISTER, signUpDTO.getCode())) {
            throw new BusinessException(ErrorCodeEnum.CODE_ERROR);
        }

        if (getUserByEmail(email) != null) {
            throw new BusinessException(ErrorCodeEnum.USER_EXIST);
        }

        UserDO userDO = new UserDO();
        userDO.setEmail(email);
        userDO.setPassword(PasswordUtil.hashPassword(signUpDTO.getPassword()));
        userDO.setNickname(signUpDTO.getNickname());
        userDO.setRoleCode("USER");
        userDO.setStatus(1);

        try {
            if (!this.save(userDO) || userDO.getId() == null) {
                throw new BusinessException(ErrorCodeEnum.SYSTEM_ERROR);
            }
        } catch (DuplicateKeyException e) {
            throw new BusinessException(ErrorCodeEnum.USER_EXIST);
        }

        verificationCodeManager.clearCode(email, CodeSceneEnum.REGISTER);

        String token = jwtUtil.createToken(userDO.getId(), userDO.getEmail());
        AuthVO signUpVO = userConvert.toVO(userDO);
        signUpVO.setToken(token);
        return signUpVO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Void resetPassword(ResetPasswordDTO resetPasswordDTO) {
        String email = normalizeEmail(resetPasswordDTO.getEmail());

        if (!verificationCodeManager.validateCode(email, CodeSceneEnum.RESET_PASSWORD, resetPasswordDTO.getCode())) {
            throw new BusinessException(ErrorCodeEnum.CODE_ERROR);
        }

        if (getUserByEmail(email) == null) {
            throw new BusinessException(ErrorCodeEnum.USER_NOT_EXIST);
        }

        UserDO userDO = new UserDO();
        userDO.setPassword(PasswordUtil.hashPassword(resetPasswordDTO.getPassword()));

        LambdaUpdateWrapper<UserDO> updateWrapper = new LambdaUpdateWrapper<>();
        updateWrapper.eq(UserDO::getEmail, email);

        // 重置密码只允许更新现有用户，避免误插入新记录。
        boolean updated = this.update(userDO, updateWrapper);
        if (!updated) {
            throw new BusinessException(ErrorCodeEnum.SYSTEM_ERROR);
        }

        verificationCodeManager.clearCode(email, CodeSceneEnum.RESET_PASSWORD);
        return null;
    }

    private UserDO getUserByEmail(String email) {
        LambdaQueryWrapper<UserDO> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(UserDO::getEmail, email);
        return this.getOne(queryWrapper, false);
    }
}
