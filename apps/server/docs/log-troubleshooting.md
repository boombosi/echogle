# Echogle 生产日志排障 SOP

## 目标
在生产环境出现报错时，基于 `traceId` 在最短路径内完成复现场景还原与定位。

## 日志文件说明
- `app.log`：所有请求的结束日志，包含 `status`、`costMs`、`traceId`。
- `error.log`：`ERROR` 级别日志，重点关注 `event=api_error`。
- `replay.log`：仅错误场景复现日志，重点关注 `event=request_replay`。

## 环境排查入口
- `dev`：日志仅输出到控制台，适合本地联调与快速调试。
- `prod`：优先查看 `/opt/echogle/logs` 下的文件日志。
- `prod` 兜底：若文件权限或磁盘异常，使用 `journalctl -u echogle` 查看 systemd/journald 中的 `ERROR` 控制台日志。

## 三步排障法
1. 获取 `traceId`  
   从报错响应头 `X-Trace-Id` 或响应体 `traceId` 复制链路标识。
2. 查错误与复现日志  
   优先查 `error.log` 看异常类型，再查 `replay.log` 看请求/响应快照。
3. 回放完整时间线  
   用相同 `traceId` 在 `app.log` 中补齐耗时、路径、状态码，确认全链路。

## 常用命令
```bash
rg "traceId=<id>" /opt/echogle/logs/*.log
rg "event=api_error" /opt/echogle/logs/error.log
rg "event=request_replay" /opt/echogle/logs/replay.log
journalctl -u echogle -p err -n 200
```

## 场景模板
### 参数错误（4xx）
- 先看 `error.log` 的 `bizCode=400` 和 `bizMessage`。
- 再看 `replay.log` 的 `requestBody` 是否缺字段、字段类型不匹配。

### 鉴权失败（401）
- 先看 `error.log` 是否为 `UNAUTHORIZED`。
- 再核对 `replay.log` 中 `query` 与请求路径，确认是否传了过期或缺失令牌。

### 上游依赖失败（如词典服务）
- 先看 `error.log` 的异常堆栈和 `stackHash`，确认是否为上游调用失败。
- 再看 `replay.log` 请求参数，复现同一入参是否稳定触发。

### 未知异常（500）
- 先记录 `stackHash` + `traceId`。
- 用 `traceId` 聚合同链路日志，优先定位第一条 `ERROR`。
- 若是偶发，按 `stackHash` 横向检索近 24 小时同类故障频次。
