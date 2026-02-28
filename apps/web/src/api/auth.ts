import request from './request'
/**
 * 登陆请求参数
 */
export interface LoginRequest{
    email:string
    password:string
}
/**
 * 发送验证码请求参数
 */
export interface SendCodeRequest{
    email:string
    type:"register"|"reset-password"
}
/**
 * 注册请求参数
 */
export interface RegisterRequest{
    nickname:string
    email:string
    password:string
    code:string
}

/**
 * 重置密码请求参数
 */
export interface resetPasswordRequest {
  email:string
    password:string
    code:string
}
/**
 * 认证响应(登陆+注册)
 */
export interface AuthResponse{
    id:string,
    nickname:string
    token:string
}

export const login=async (params:LoginRequest):Promise<AuthResponse>=>{
    return await request.post('/auth/login',params)
}
export const sendCode=async (params:SendCodeRequest):Promise<void>=>{
    return await request.post('/auth/send-code',params)
}
export const register=async(params:RegisterRequest):Promise<AuthResponse>=>{
    return await request.post('/auth/register',params)
}

export const resetPassword=async (params: resetPasswordRequest):Promise<void> =>{
    return await request.post('/auth/reset-password',params)
}

