package com.echogle.server.service.impl;

import com.echogle.server.service.EmailService;
import com.tencentcloudapi.ses.v20201002.SesClient;
import com.tencentcloudapi.ses.v20201002.models.SendEmailRequest;
import com.tencentcloudapi.ses.v20201002.models.SendEmailResponse;
import com.tencentcloudapi.ses.v20201002.models.Simple;
import com.tencentcloudapi.ses.v20201002.models.Template;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailServiceImpl implements EmailService {

    @Autowired
    private SesClient sesClient; // 直接注入启动时创建好的单例

    @Value("${tencentcloud.ses.fromEmail}")
    private String fromEmail;

    public boolean sendHtmlMail(String toEmail, String subject, String htmlContent) {
        try {
            SendEmailRequest req = new SendEmailRequest();
            req.setFromEmailAddress(fromEmail);
            req.setDestination(new String[]{toEmail});
            req.setSubject(subject);

            // 1. 创建 Simple 对象
            Simple simple = new Simple();
            // 2. 在 Simple 对象里设置 HTML
            simple.setHtml(htmlContent); // 这里才是 setHtml
            // 3. 把 Simple 对象放入 Request
            req.setSimple(simple);
            // 直接使用注入的单例 client 发送
            SendEmailResponse resp = sesClient.SendEmail(req);

            log.info("邮件发送成功, RequestId: {}", resp.getRequestId());
            return true;
        } catch (Exception e) {
            log.error("邮件发送异常: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public boolean sendTemplateMail(String toEmail, String subject, Long templateId, String templateData) {
        try {
            SendEmailRequest req = new SendEmailRequest();
            req.setFromEmailAddress(fromEmail);
            req.setDestination(new String[]{toEmail});
            if (subject != null && !subject.isEmpty()) {
                req.setSubject(subject);
            } else {
                // API 要求必须有 Subject，如果用户未传，使用默认值
                req.setSubject("Echogle 验证码");
            }

            Template template = new Template();
            template.setTemplateID(templateId);
            template.setTemplateData(templateData);

            req.setTemplate(template);

            SendEmailResponse resp = sesClient.SendEmail(req);
            log.info("模板邮件发送成功, RequestId: {}", resp.getRequestId());
            return true;
        } catch (Exception e) {
            log.error("模板邮件发送异常: {}", e.getMessage());
            return false;
        }
    }
}