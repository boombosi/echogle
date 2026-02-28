package com.echogle.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import lombok.Data;

@Data
public class EcDictDO {


        @TableId(type = IdType.AUTO)
        private Integer id;

        /** 单词 */
        private String word;

        /** 音标 */
        private String phonetic;

        /** 英文释义 */
        private String definition;

        /** 中文翻译 */
        private String translation;

        /** 词性 */
        private String pos;

        /** 柯林斯星级 */
        private Integer collins;

        /** 是否牛津词典 */
        private Integer oxford;

        /** 标签 */
        private String tag;

        /** BNC 词频 */
        private Integer bnc;

        /** COCA 词频 */
        private Integer frq;

        /** 词形变化 */
        private String exchange;

        /** 详细信息 */
        private String detail;

        /** 音频地址 */
        private String audio;

}
