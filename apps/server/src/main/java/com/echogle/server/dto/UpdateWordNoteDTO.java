package com.echogle.server.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateWordNoteDTO {
  @NotNull(message = "id 不能为空")
  private Long id;
  @NotNull(message = "wordBookId 不能为空")
  private Long wordBookId;
  @Size(max = 1000, message = "笔记长度不能超过 1000")
  private String note;
}
