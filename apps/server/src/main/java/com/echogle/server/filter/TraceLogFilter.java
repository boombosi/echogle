package com.echogle.server.filter;

import com.echogle.server.config.properties.EchogleLoggingProperties;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

/**
 * 请求链路日志过滤器。
 * 主要职责：
 * 1. 为每个请求解析或生成 traceId，并写入响应头、请求属性与 MDC；
 * 2. 记录请求完成日志（耗时、状态码、客户端信息）；
 * 3. 当出现异常或服务端错误时，输出可复现场景日志（请求/响应体快照）。
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class TraceLogFilter extends OncePerRequestFilter {

    /** 在 request attribute 中透传 traceId，供后续组件复用。 */
    public static final String TRACE_ID_ATTRIBUTE = "traceId";
    /** 在 request attribute 中透传用户标识，通常由认证流程写入。 */
    public static final String USER_ID_ATTRIBUTE = "userId";
    /** 标记请求处理过程中是否发生业务异常，用于触发重放日志。 */
    public static final String ERROR_OCCURRED_ATTRIBUTE = "errorOccurred";
    /** MDC 中 traceId 的键名。 */
    public static final String MDC_TRACE_ID_KEY = "traceId";
    /** MDC 中 userId 的键名。 */
    public static final String MDC_USER_ID_KEY = "userId";

    private static final Logger REPLAY_LOGGER = LoggerFactory.getLogger("REPLAY_LOGGER");
    private static final AntPathMatcher PATH_MATCHER = new AntPathMatcher();
    private static final String UNKNOWN = "-";
    private static final int INTERNAL_SERVER_ERROR = 500;

    private final EchogleLoggingProperties loggingProperties;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // 按配置排除无需链路日志的路径（例如健康检查、静态资源等）。
        List<String> excludePaths = loggingProperties.getExcludePaths();
        if (excludePaths == null || excludePaths.isEmpty()) {
            return false;
        }

        String uri = request.getRequestURI();
        return excludePaths.stream().anyMatch(pattern -> PATH_MATCHER.match(pattern, uri));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        long startTime = System.currentTimeMillis();
        // 进入业务前先固化请求关键信息，避免后续对象状态变化影响日志一致性。
        String traceId = resolveTraceId(request);
        String method = request.getMethod();
        String path = request.getRequestURI();
        String clientIp = resolveClientIp(request);
        String userAgent = normalizeToOneLine(request.getHeader("User-Agent"));

        // 包装 request/response 以缓存 body，便于在 finally 中输出重放日志。
        ContentCachingRequestWrapper requestWrapper = new ContentCachingRequestWrapper(request);
        ContentCachingResponseWrapper responseWrapper = new ContentCachingResponseWrapper(response);

        Throwable throwable = null;
        try {
            // traceId 同时写入响应头与请求属性，便于前后端和下游链路统一追踪。
            responseWrapper.setHeader(loggingProperties.getHeaderTraceIdName(), traceId);
            requestWrapper.setAttribute(TRACE_ID_ATTRIBUTE, traceId);

            // 将请求维度信息写入 MDC，供日志模板自动输出。
            MDC.put(MDC_TRACE_ID_KEY, traceId);
            MDC.put("method", method);
            MDC.put("path", path);
            MDC.put(MDC_USER_ID_KEY, UNKNOWN);

            filterChain.doFilter(requestWrapper, responseWrapper);
        } catch (Throwable ex) {
            throwable = ex;
            throw ex;
        } finally {
            // 在 finally 中统一记录结束日志，保证异常场景也能落日志。
            int status = responseWrapper.getStatus();
            long costMs = System.currentTimeMillis() - startTime;
            String userId = resolveUserId(requestWrapper);
            if (StringUtils.hasText(userId)) {
                MDC.put(MDC_USER_ID_KEY, userId);
            }
            MDC.put("status", String.valueOf(status));
            MDC.put("costMs", String.valueOf(costMs));

            logWithEvent("request_end", () ->
                    log.info("status={} costMs={} clientIp={} ua={}", status, costMs, quoteValue(clientIp), quoteValue(userAgent)));

            // 仅在明确失败场景记录回放日志，避免无意义增加日志体量。
            boolean errorOccurred = Boolean.TRUE.equals(requestWrapper.getAttribute(ERROR_OCCURRED_ATTRIBUTE));
            boolean shouldReplay = loggingProperties.isReplayEnabled()
                    && (throwable != null || status >= INTERNAL_SERVER_ERROR || errorOccurred);
            if (shouldReplay) {
                String query = normalizeToOneLine(requestWrapper.getQueryString());
                String requestBody = readRequestBody(requestWrapper);
                String responseBody = readResponseBody(responseWrapper);
                String exClass = throwable == null ? UNKNOWN : throwable.getClass().getName();
                String exMessage = throwable == null ? UNKNOWN : normalizeToOneLine(throwable.getMessage());
                logWithEvent("request_replay", () ->
                        REPLAY_LOGGER.error(
                                "status={} costMs={} query={} requestBody={} responseBody={} exClass={} exMessage={}",
                                status,
                                costMs,
                                quoteValue(query),
                                quoteValue(requestBody),
                                quoteValue(responseBody),
                                quoteValue(exClass),
                                quoteValue(exMessage)
                        ));
            }

            // ContentCachingResponseWrapper 需要显式回写，否则客户端拿不到响应体。
            responseWrapper.copyBodyToResponse();
            // 请求结束后清理 MDC，防止线程复用引起上下文串线。
            MDC.clear();
        }
    }

    private String resolveTraceId(HttpServletRequest request) {
        String headerName = loggingProperties.getHeaderTraceIdName();
        String traceId = request.getHeader(headerName);
        if (StringUtils.hasText(traceId)) {
            // 复用上游链路的 traceId，保证跨服务可追踪。
            return normalizeToOneLine(traceId);
        }
        // 本地兜底生成紧凑 UUID（去掉横杠）。
        return UUID.randomUUID().toString().replace("-", "");
    }

    private String resolveUserId(HttpServletRequest request) {
        Object userId = request.getAttribute(USER_ID_ATTRIBUTE);
        if (userId == null) {
            return UNKNOWN;
        }
        return String.valueOf(userId);
    }

    private String resolveClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (StringUtils.hasText(xForwardedFor)) {
            return normalizeToOneLine(xForwardedFor.split(",")[0].trim());
        }
        String xRealIp = request.getHeader("X-Real-IP");
        if (StringUtils.hasText(xRealIp)) {
            return normalizeToOneLine(xRealIp);
        }
        return normalizeToOneLine(request.getRemoteAddr());
    }

    private String readRequestBody(ContentCachingRequestWrapper requestWrapper) {
        byte[] content = requestWrapper.getContentAsByteArray();
        if (content.length == 0) {
            return UNKNOWN;
        }

        if (!isTextContentType(requestWrapper.getContentType())) {
            return "[binary:" + content.length + "bytes]";
        }

        String body = decode(content, requestWrapper.getCharacterEncoding(), requestWrapper.getContentType());
        return truncate(normalizeToOneLine(body), loggingProperties.getBodyMaxLength());
    }

    private String readResponseBody(ContentCachingResponseWrapper responseWrapper) {
        byte[] content = responseWrapper.getContentAsByteArray();
        if (content.length == 0) {
            return UNKNOWN;
        }

        if (!isTextContentType(responseWrapper.getContentType())) {
            return "[binary:" + content.length + "bytes]";
        }

        String body = decode(content, responseWrapper.getCharacterEncoding(), responseWrapper.getContentType());
        return truncate(normalizeToOneLine(body), loggingProperties.getResponseMaxLength());
    }

    private String decode(byte[] content, String encoding, String contentType) {
        Charset charset = StandardCharsets.UTF_8;
        if (StringUtils.hasText(encoding)) {
            try {
                charset = Charset.forName(encoding);
                // 部分场景 JSON 会被误标为 ISO-8859-1，这里统一矫正为 UTF-8。
                if (StandardCharsets.ISO_8859_1.equals(charset)
                        && StringUtils.hasText(contentType)
                        && contentType.toLowerCase().contains("application/json")) {
                    charset = StandardCharsets.UTF_8;
                }
            } catch (Exception ignored) {
                // 声明编码非法时回退 UTF-8，避免日志流程被中断。
                charset = StandardCharsets.UTF_8;
            }
        }
        return new String(content, charset);
    }

    private boolean isTextContentType(String contentType) {
        if (!StringUtils.hasText(contentType)) {
            return true;
        }

        String value = contentType.toLowerCase();
        return value.contains("application/json")
                || value.contains("application/xml")
                || value.contains("application/x-www-form-urlencoded")
                || value.contains("text/")
                || value.contains("multipart/form-data");
    }

    private String truncate(String value, int maxLength) {
        if (!StringUtils.hasText(value)) {
            return UNKNOWN;
        }
        if (maxLength <= 0 || value.length() <= maxLength) {
            return value;
        }
        // 超限只保留前缀并打标，防止超大报文冲击日志系统。
        return value.substring(0, maxLength) + "...(truncated)";
    }

    private String normalizeToOneLine(String value) {
        if (!StringUtils.hasText(value)) {
            return UNKNOWN;
        }
        // 压平控制字符，降低日志注入风险并提升检索可读性。
        return value.replaceAll("[\\r\\n\\t]+", " ").trim();
    }

    private String quoteValue(String value) {
        if (!StringUtils.hasText(value)) {
            return "\"" + UNKNOWN + "\"";
        }
        String escaped = value.replace("\\", "\\\\").replace("\"", "\\\"");
        return "\"" + escaped + "\"";
    }

    private void logWithEvent(String event, Runnable runnable) {
        MDC.put("event", event);
        try {
            runnable.run();
        } finally {
            MDC.remove("event");
        }
    }
}
