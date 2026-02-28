package com.echogle.server.common;

import com.echogle.server.service.ArticleService;
import com.echogle.server.vo.ArticleDifficultyVO;
import lombok.Data;

import java.util.List;

@Data
public class ApiResponse<T> {
    private Integer code;
    private String message;
    private T data;
    private String traceId;

    private ApiResponse() {
    }

    public static <T> ApiResponse<T> error(Integer code, String message) {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(code);
        apiResponse.setMessage(message);
        return apiResponse;
    }

    public static <T> ApiResponse<T> error(Integer code, String message, String traceId) {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(code);
        apiResponse.setMessage(message);
        apiResponse.setTraceId(traceId);
        return apiResponse;
    }

    public static <T> ApiResponse<T> error(Integer code, String message, T data) {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(code);
        apiResponse.setMessage(message);
        apiResponse.setData(data);
        return apiResponse;
    }

    public static <T> ApiResponse<T> error(Integer code, String message, T data, String traceId) {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(code);
        apiResponse.setMessage(message);
        apiResponse.setData(data);
        apiResponse.setTraceId(traceId);
        return apiResponse;
    }

    public static <T> ApiResponse<T> success() {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(0);
        return apiResponse;
    }

    public static <T> ApiResponse<T> success(T data) {
        ApiResponse<T> apiResponse = new ApiResponse<T>();
        apiResponse.setCode(0);
        apiResponse.setData(data);
        return apiResponse;
    }


}
