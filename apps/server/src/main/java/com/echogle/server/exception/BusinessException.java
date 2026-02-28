package com.echogle.server.exception;

import com.echogle.server.enums.ErrorCodeEnum;
import lombok.Getter;

/**
 * 自定义业务异常
 * 用于在业务逻辑中主动抛出，由 GlobalExceptionHandler 捕获处理
 */
@Getter
public class BusinessException extends RuntimeException {

    private final Integer code;
    private final String message;

    /**
     * 使用枚举构造异常 (推荐)
     */
    public BusinessException(ErrorCodeEnum errorCodeEnum) {
        super(errorCodeEnum.getMessage());
        this.code = errorCodeEnum.getCode();
        this.message = errorCodeEnum.getMessage();
    }

    /**
     * 使用枚举但自定义消息
     */
    public BusinessException(ErrorCodeEnum errorCodeEnum, String message) {
        super(message);
        this.code = errorCodeEnum.getCode();
        this.message = message;
    }

    /**
     * 自定义错误码和消息 (不推荐，尽量用枚举)
     */
    public BusinessException(Integer code, String message) {
        super(message);
        this.code = code;
        this.message = message;
    }
}
