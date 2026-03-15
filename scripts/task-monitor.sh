#!/bin/bash
# 任务监控脚本 - 查看当前运行的任务状态

echo "=== 当前 Agent 会话状态 ==="
echo ""

# 查看活跃会话
echo "📊 活跃会话:"
openclaw sessions list --active 2>/dev/null || sessions_list --activeMinutes 60 2>/dev/null || echo "  无活跃会话"

echo ""
echo "=== 检查后台进程 ==="
ps aux | grep -E "node|npm|python" | grep -v grep | head -10

echo ""
echo "=== 内存使用 ==="
free -h

echo ""
echo "=== 磁盘使用 ==="
df -h / | tail -1
