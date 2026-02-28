package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.service.DictQueryService;
import com.echogle.server.vo.DictQueryVO;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * 词典查询接口。
 */
@RestController
@Validated
@RequestMapping("/dict")
@RequiredArgsConstructor
public class DictController {

    private final DictQueryService dictQueryService;

    @GetMapping("/query")
    public ApiResponse<DictQueryVO> query(@RequestParam("q") @NotBlank(message = "q 不能为空") String query) {
        return ApiResponse.success(dictQueryService.query(query));
    }
}
