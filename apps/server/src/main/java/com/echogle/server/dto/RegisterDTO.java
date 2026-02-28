package com.echogle.server.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterDTO {
    @NotBlank(message="用户名不能为空")
    @Size(max=50,message="用户名过长")
    private String nickname;
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    @Size(max = 128, message = "邮箱长度过长")
    private String email;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, max = 16, message = "密码长度必须为6-16位")
    @Pattern(
            regexp = "^[A-Za-z0-9\\]!@#$%^&*()_+=\\[{};':\"\\\\|,.<>/?`~-]+$",
            message = "密码包含无效字符"
    )
    private String password;

    @NotBlank(message = "验证码不能为空")
    @Pattern(regexp = "\\d{4}", message = "验证码必须为四位数字")

    private String code;
}

