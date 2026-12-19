# CloverNT VideoDirect

CloverNT 视频直链播放插件，使用 TypeScript 编写。

- 聊天视频、以文件附件发送的视频均可点击「直链播放」。
- 在独立窗口中在线播放，无需先下载完整文件。
- 鼠标移入视频显示播放条，移出立即缓动隐藏。
- 支持左右方向键快进/回退 5 秒；播放时按住视频 0.3 秒临时 2 倍速，松开恢复原速。
- 支持进度拖动、音量、全屏；窗口根据视频比例调整大小。
- 视频文件按钮位于右下角，使用半透明背景。

## 安装

从 [Releases](https://github.com/greepar/CloverNT-VideoDirect/releases) 下载 `VideoDirect-v0.1.1.zip`，解压后将 `VideoDirect` 文件夹放入 CloverLoader 的 `plugins/` 目录，在插件管理中加载或重启 QQ。

需要已安装并启用 CloverCore，且该版本 SDK 提供 `nt.richMedia.getVideoPlayUrl`、`nt.file.getGroupFileUrl` 和 `nt.file.getPrivateFileUrl`。
无需开启远程调试，也无需配置访问令牌。

## 支持范围

支持普通视频消息，以及扩展名为 MP4、MOV、M4V、WebM、OGV、OGG、MKV、AVI 的视频附件。实际解码能力由 QQ 所用 Electron 的编解码支持决定，部分容器或编码可能无法播放；过期文件及失效直链也无法播放。

macOS 已实测普通视频和群聊 MOV 附件。Windows、Linux 使用系统原生标题栏，尚未实机验证；私聊视频附件尚未实测。聊天 DOM 与 Vue 消息组件发生变化时，按钮可能需要适配。

## 构建

需要 Node.js 22+、npm 和 Python 3：

```sh
npm ci
npm run package
```

产物位于 `release/`。安装包中的 `VideoDirect/` 目录包含 JS 入口、清单及许可证。
推送 `v*` 标签后，GitHub Actions 会构建安装包、生成 SHA-256 校验文件并发布 Release。

## 许可证

GPL-3.0-only，见 [LICENSE](LICENSE)。

基于 [CloverNT 插件接口](https://clovernt.github.io/docs/core/plugins) 开发，播放器界面参考 QQ 视频预览布局。
