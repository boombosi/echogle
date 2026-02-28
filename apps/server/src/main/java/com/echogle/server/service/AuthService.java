package com.echogle.server.service;

import com.echogle.server.dto.LoginDTO;
import com.echogle.server.dto.ResetPasswordDTO;
import com.echogle.server.dto.SendCodeDTO;
import com.echogle.server.dto.RegisterDTO;
import com.echogle.server.vo.AuthVO;
import jakarta.validation.Valid;

public interface AuthService {
    AuthVO login(LoginDTO loginDTO);

    void sendCode(SendCodeDTO sendCodeDTO);

    AuthVO signUp(RegisterDTO signUpDTO);

    Void resetPassword(@Valid ResetPasswordDTO resetPasswordDTO);
}
