# DSH Turn Chime Client

> 给 DeepSeek Harness (DSH) 用的小插件：助手回复完成时，在应用窗口里响一声短促的双音提示音。

English: [README.en.md](README.en.md)

## 它做什么

- 助手回合结束（`running: true → false`）时，播放一声 880 Hz → 1174.66 Hz 的双音（正弦波，约 0.3 秒）。
- 纯客户端（renderer）Web Audio 发声；不依赖宿主子进程、系统提示音或音频文件。
- 不联网、不需要 API Key、不读写凭证。

## 原理

- DSH client plugin，注册一个隐形组件到 `conversation.composer.dock`（session scope）。
- 通过 `useSession((s) => s.running)` 观察当前会话的运行状态。
- `running` 从 `true` 变 `false` 时调用 `playChime()`。
- 在 Electron renderer（用户桌面会话）创建 `AudioContext`，用两个 `OscillatorNode` 发声。
- 因此声音在 GUI 进程内发出，能到达用户扬声器（与在宿主子进程 spawn 系统命令不同）。

## 兼容性

- 已在 DeepSeek Harness 0.3.0-rc.3 / 0.3.0-rc.4（Windows）上使用。
- 其他平台理论可行，但未测试。

## 安装

前置：已安装 DSH；profile 目录通常是 `~/.dsh/profiles/desktop`（Windows 为 `C:\Users\<你>\.dsh\profiles\desktop`）。

### 方式 A：DSH 插件管理器（推荐）

1. 克隆本仓库：

   ```bash
   git clone https://github.com/YoungClaw/dsh-turn-chime-client.git
   ```

2. 在 DSH 里用 `plugin_manager` 的 `install_bundle`，target 指向克隆下来的目录；或在 设置 → 插件 → 添加插件 中选择该目录。
3. 按提示重启/刷新 DSH 窗口。

### 方式 B：手动复制

1. 把整个仓库目录复制到 `<PROFILE_DIR>/node_modules/@local/turn-chime-client/`。
2. 在 `<PROFILE_DIR>/package.json` 的 `dsh.profile.bundles` 数组里加入 `"@local/turn-chime-client"`。
3. 重启 DSH。

## 验证

给助手发一句话；回合结束时听到一声上行双音即成功。

听不到时：

- 确认插件已启用，且重启/刷新过 DSH 窗口。
- 确认 `<PROFILE_DIR>/package.json` 的 `dsh.profile.bundles` 里有 `"@local/turn-chime-client"`。
- 若窗口从未有过用户交互，Electron/Chromium 的 AudioContext 自动播放策略可能静音；正常使用中的窗口通常已解锁。

## 自定义

编辑 `client.js` 的 `playChime()`：

- `[[880, 0], [1174.66, 0.14]]`：两个音的频率（Hz）与起始偏移（秒）。
- `osc.type = 'sine'`：波形（`sine` / `triangle` / `square` / `sawtooth`）。
- `0.25`：峰值音量；`0.32`：衰减时长。

示例：改成下行双音 `[[659.25, 0], [392, 0.16]]`，并把波形改为 `triangle`。

## 限制

- 仅适用于 DeepSeek Harness，依赖其 client slot / `useSession` API；不是通用浏览器插件。
- 只在 DSH 桌面窗口（renderer）发声；CLI / headless 场景不适用。
- 每个回合结束都会响，包括用户主动中断的回合。
- 无内置音量控制（用系统/浏览器音量）。
- 未在 macOS / Linux 上测试。

## 文件结构

```
.
├── client.js          # 客户端插件：监听 running 并播放提示音
├── index.js           # 空 Host 入口（纯客户端 bundle）
├── cordis.patch.yml   # bundle 声明
├── package.json       # 包清单与 DSH client 配置
├── locale/            # 插件显示名与描述（en / zh）
├── icon.svg           # 插件图标
├── README.md / README.en.md
└── LICENSE
```

## License

MIT
