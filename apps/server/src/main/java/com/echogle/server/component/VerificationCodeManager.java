package com.echogle.server.component;

import com.echogle.server.enums.CodeSceneEnum;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class VerificationCodeManager {

    private final AuthCodeCache authCodeCache;
    private final EmailService emailService;

    @Value("${tencentcloud.ses.sendCodeTemplateId}")
    private Long sendCodeTemplateId;

    public boolean sendCode(String email, CodeSceneEnum type) {
        if (!authCodeCache.canCache(email, type)) {
            throw new BusinessException(ErrorCodeEnum.CODE_SEND_TOO_FAST);
        }

        String code = authCodeCache.generateCode();
        String templateData = String.format("{\"code\":\"%s\"}", code);

        // 邮件主题使用面向用户的中文描述，场景 code 主要用于协议与日志。
        boolean success = emailService.sendTemplateMail(email, type.getDescription(), sendCodeTemplateId, templateData);
        if (!success) {
            log.warn("Send verification code failed, email={}, typeCode={}", email, type.getCode());
            throw new BusinessException(ErrorCodeEnum.CODE_SEND_FAIL);
        }

        authCodeCache.set(email, type, code);
        return true;
    }

    public boolean validateCode(String email, CodeSceneEnum type, String inputCode) {
        if (inputCode == null) {
            return false;
        }
        String cachedCode = authCodeCache.get(email, type);
        return cachedCode != null && cachedCode.equals(inputCode.trim());
    }

    public void clearCode(String email, CodeSceneEnum type) {
        authCodeCache.removeCode(email, type);
    }
}
