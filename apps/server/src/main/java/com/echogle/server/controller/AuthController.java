package com.echogle.server.controller;

import com.echogle.server.common.ApiResponse;
import com.echogle.server.dto.LoginDTO;
import com.echogle.server.dto.ResetPasswordDTO;
import com.echogle.server.dto.SendCodeDTO;
import com.echogle.server.dto.RegisterDTO;
import com.echogle.server.service.AuthService;
import com.echogle.server.vo.AuthVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<AuthVO> login(@Valid @RequestBody LoginDTO loginDTO) {
       return ApiResponse.success(authService.login(loginDTO));
    }

    @PostMapping("/send-code")
    public ApiResponse<Void> sendCode(@Valid @RequestBody SendCodeDTO sendCodeDTO) {
        authService.sendCode(sendCodeDTO);
        return ApiResponse.success();
    }

    @PostMapping("/register")
    public ApiResponse<AuthVO> register(@Valid @RequestBody RegisterDTO signUpDTO){
        return ApiResponse.success(authService.signUp(signUpDTO));
    }
    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordDTO resetPasswordDTO){
        return ApiResponse.success(authService.resetPassword(resetPasswordDTO));
    }
}
