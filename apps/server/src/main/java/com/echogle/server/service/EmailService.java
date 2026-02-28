package com.echogle.server.service;

public interface EmailService {
    /**
     * 发送简单 HTML 邮件
     * @param toEmail 收件人地址
     * @param subject 邮件主题
     * @param htmlContent 邮件内容
     */
     boolean sendHtmlMail(String toEmail, String subject, String htmlContent);
    /**
     * 发送模板邮件
     * @param toEmail 收件人地址
     * @param subject 邮件主题
     * @param templateId 腾讯云模板ID
     * @param templateData 模板参数（JSON字符串），例如 "{\"code\":\"1234\"}"
     */
    boolean sendTemplateMail(String toEmail, String subject, Long templateId, String templateData);
}
