package com.echogle.server.util;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {
    /**
     * 密码加密
     * @param plainPassword
     * @return
     */
  public static String hashPassword(String plainPassword){
      return BCrypt.hashpw(plainPassword, BCrypt.gensalt());
  }

    /**
     * 校验密码是否正确
     * @param plainPassword
     * @param hashPassword
     * @return
     */
  public static boolean checkPassword(String plainPassword,String hashPassword){
      try{
          return BCrypt.checkpw(plainPassword,hashPassword);
      }
      catch(Exception e){
          //密码校验失败
          return false;
      }
  }
}
