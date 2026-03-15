---
name: long-task-monitor
description: 长任务监控方案 - Worker-Monitor 架构，通过 hook-logger 日志监控 Worker 状态
metadata:
  openclaw:
    emoji: "📊"
    category: "monitoring"
    tags: ["task", "long-running", "worker", "monitor", "background"]
---

# 长任务监控 (Worker-Monitor 架构)

## 架构说明

```
┌─────────────┐      监控       ┌─────────────┐
│  Monitor    │ ◄─────────────► │   Worker    │
│  (主会话)   │   每轮汇报      │  (子代理)   │
└─────────────┘                └─────────────┘
        │
        ▼
   sessions_send
   (定期轮询)
```

## 核心概念

### Worker (子代理)
- 执行实际任务的子代理
- 每轮任务完成后通过 **Announce** 汇报状态
- 汇报内容：完成进度、遇到的问题、下一步计划

### Monitor (主会话)
- 监控 Worker 状态
- 通过 `sessions_send` 定期轮询
- 间隔：每轮约 10 分钟

## 使用方式

### 1. 启动 Worker 任务

使用 `sessions_spawn` 创建子代理：

```bash
sessions_spawn --task "执行长任务..." --mode run
```

### 2. Worker 汇报状态

Worker 完成任务后应主动汇报：

```
我已完成：
- ✅ 步骤1: xxx
- ✅ 步骤2: xxx
- ⏳ 步骤3: 进行中

遇到的问题: 无
下一步计划: xxx
```

### 3. Monitor 监控状态

使用 `sessions_list` 查看活跃会话：

```bash
# 查看所有活跃会话
sessions_list --activeMinutes 60

# 查看会话历史
sessions_history --sessionKey <worker_session_key>
```

### 4. 定期检查

设置心跳检查任务是否还在运行：

```bash
# 检查任务状态
openclaw sessions list
```

## 触发词

- "长任务"
- "监控任务"
- "任务监控"
- "后台任务"

## 最佳实践

1. **明确任务目标**: 启动时清晰描述要完成的任务
2. **定期汇报**: Worker 每完成一个阶段就汇报进度
3. **异常处理**: 出错时立即汇报，不要等到超时
4. **结果收集**: 完成后用 `sessions_send` 发送结果给 Monitor

## 依赖

- OpenClaw 2.21+
- sessions_send 工具
- sessions_spawn 工具
