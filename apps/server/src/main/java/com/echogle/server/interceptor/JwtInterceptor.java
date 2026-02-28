package com.echogle.server.interceptor;

import com.echogle.server.common.UserContext;
import com.echogle.server.enums.ErrorCodeEnum;
import com.echogle.server.exception.BusinessException;
import com.echogle.server.filter.TraceLogFilter;
import com.echogle.server.util.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        // 预检请求直接放行，避免 CORS 预检在鉴权前失败。
        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            return true;
        }

        String token = request.getHeader("Authorization");
        if (!StringUtils.hasText(token)) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }

        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        Claims claims = jwtUtil.parseToken(token);
        if (claims == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }

        String userIdStr = claims.getSubject();
        if (userIdStr == null) {
            throw new BusinessException(ErrorCodeEnum.UNAUTHORIZED);
        }

        Long userId = Long.parseLong(userIdStr);
        UserContext.setUserId(userId);
        request.setAttribute(TraceLogFilter.USER_ID_ATTRIBUTE, userId);
        MDC.put(TraceLogFilter.MDC_USER_ID_KEY, String.valueOf(userId));

        // 令牌接近过期时自动续期，并通过响应头返回新令牌。
        if (jwtUtil.isTokenNearExpiration(claims)) {
            String email = (String) claims.get("email");
            String newToken = jwtUtil.createToken(userId, email);
            response.setHeader("Authorization-Update", newToken);
            response.setHeader("Access-Control-Expose-Headers", "Authorization-Update,X-Trace-Id");
            log.info("Token auto-renewed for user {}", userId);
        }

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        // 请求结束后清理 ThreadLocal，防止线程复用导致上下文污染。
        UserContext.clear();
    }
}
