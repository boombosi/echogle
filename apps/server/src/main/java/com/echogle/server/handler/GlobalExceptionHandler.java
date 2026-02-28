package com.echogle.server.handler;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.common.UserContext;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.filter.TraceLogFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.util.StringUtils;
import org.springframework.validation.BindException;
import org.springframework.validation.ObjectError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理器。
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 业务规则不满足，业务流程失败的异常
     * @param e
     * @param request
     * @return
     */
    @ExceptionHandler(BusinessException.class)
    public ApiResponse<Void> handleBusinessException(BusinessException e, HttpServletRequest request) {
        markErrorOccurred(request);
        String traceId = resolveTraceId(request);
        withApiErrorEvent(() -> log.warn(
                "bizCode={} bizMessage={} traceId={} userId={} uri={} method={}",
                e.getCode(),
                e.getMessage(),
                traceId,
                resolveUserId(request),
                request.getRequestURI(),
                request.getMethod()
        ));
        return ApiResponse.error(e.getCode(), e.getMessage(), traceId);
    }

    /**
     * valid @RequestBody 的 JSON DTO 校验失败
     * @param e
     * @param request
     * @return
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ApiResponse<Void> handleValidationException(MethodArgumentNotValidException e, HttpServletRequest request) {
        ObjectError error = e.getBindingResult().getAllErrors().get(0);
        String msg = error.getDefaultMessage();
        return buildParamError(msg, request);
    }
    /** 
     * bind 异常
     */
    @ExceptionHandler(BindException.class)
    public ApiResponse<Void> handleBindException(BindException e, HttpServletRequest request) {
        ObjectError error = e.getBindingResult().getAllErrors().get(0);
        String msg = error.getDefaultMessage();
        return buildParamError(msg, request);
    }
    /**
     *valid 直接校验 方法参数（@RequestParam / @PathVariable / Service 方法参数）失败
     * @param e
     * @param request
     * @return
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ApiResponse<Void> handleConstraintViolationException(ConstraintViolationException e, HttpServletRequest request) {
        String msg = "参数错误";
        if (!e.getConstraintViolations().isEmpty()) {
            ConstraintViolation<?> violation = e.getConstraintViolations().iterator().next();
            msg = violation.getMessage();
        }
        return buildParamError(msg, request);
    }
      /**
       * 你的接口里声明了某个 必填请求参数（通常是 @RequestParam）
       *  但前端请求里 没传这个参数
       * Spring 在进入方法前就抛了这个异常
       * @param e
       * @param request
       * @return
       */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ApiResponse<Void> handleMissingServletRequestParameterException(MissingServletRequestParameterException e, HttpServletRequest request) {
        String msg = String.format("缺少必填参数: %s", e.getParameterName());
        return buildParamError(msg, request);
    }
    /**
     * 方法参数值不合法
     *  但参数类型本身可能是对的，只是值不符合业务/方法要求
     * @param e
     * @param request
     * @return
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ApiResponse<Void> handleIllegalArgumentException(IllegalArgumentException e, HttpServletRequest request) {
        return buildParamError(e.getMessage(), request);
    }

    /**
     * 请求体 JSON 非法时统一按参数错误返回。
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ApiResponse<Void> handleHttpMessageNotReadableException(HttpMessageNotReadableException e, HttpServletRequest request) {
        String msg = "请求体格式错误，请检查 JSON 结构和字段类型";
        return buildParamError(msg, request);
    }

    /**
     * 服务端发生了未预期异常（系统错误 / 程序 bug / 空指针 / DB异常等）
     * @param e
     * @param request
     * @return
     */
    @ExceptionHandler(Exception.class)
    public ApiResponse<Void> handleException(Exception e, HttpServletRequest request) {
        markErrorOccurred(request);
        String traceId = resolveTraceId(request);
        String stackHash = buildStackHash(e);
        withApiErrorEvent(() -> log.error(
                "stackHash={} traceId={} userId={} uri={} method={} message={}",
                stackHash,
                traceId,
                resolveUserId(request),
                request.getRequestURI(),
                request.getMethod(),
                e.getMessage(),
                e
        ));
        return ApiResponse.error(ErrorCodeEnum.SYSTEM_ERROR.getCode(), ErrorCodeEnum.SYSTEM_ERROR.getMessage(), traceId);
    }
    /**
     * 构建客户端参数错误的响应，并记录警告日志。通常用于处理各种参数校验失败的情况。
     * @param message
     * @param request
     * @return
     */
    private ApiResponse<Void> buildParamError(String message, HttpServletRequest request) {
        markErrorOccurred(request);
        String traceId = resolveTraceId(request);
        withApiErrorEvent(() -> log.warn(
                "bizCode={} bizMessage={} traceId={} userId={} uri={} method={}",
                ErrorCodeEnum.PARAM_ERROR.getCode(),
                message,
                traceId,
                resolveUserId(request),
                request.getRequestURI(),
                request.getMethod()
        ));
        return ApiResponse.error(ErrorCodeEnum.PARAM_ERROR.getCode(), message, traceId);
    }

    private String resolveTraceId(HttpServletRequest request) {
        Object traceId = request.getAttribute(TraceLogFilter.TRACE_ID_ATTRIBUTE);
        if (traceId != null) {
            return String.valueOf(traceId);
        }
        String mdcTraceId = MDC.get(TraceLogFilter.MDC_TRACE_ID_KEY);
        return StringUtils.hasText(mdcTraceId) ? mdcTraceId : "-";
    }

    private String resolveUserId(HttpServletRequest request) {
        Object userId = request.getAttribute(TraceLogFilter.USER_ID_ATTRIBUTE);
        if (userId != null) {
            return String.valueOf(userId);
        }
        Long contextUserId = UserContext.getUserId();
        if (contextUserId != null) {
            return String.valueOf(contextUserId);
        }
        String mdcUserId = MDC.get(TraceLogFilter.MDC_USER_ID_KEY);
        return StringUtils.hasText(mdcUserId) ? mdcUserId : "-";
    }

    private String buildStackHash(Exception e) {
        StackTraceElement[] trace = e.getStackTrace();
        String firstFrame = trace.length == 0 ? "no-stack" : trace[0].toString();
        String source = e.getClass().getName() + "|" + firstFrame;
        return Integer.toHexString(source.hashCode());
    }

    private void withApiErrorEvent(Runnable runnable) {
        MDC.put("event", "api_error");
        try {
            runnable.run();
        } finally {
            MDC.remove("event");
        }
    }

    private void markErrorOccurred(HttpServletRequest request) {
        request.setAttribute(TraceLogFilter.ERROR_OCCURRED_ATTRIBUTE, true);
    }
}
