# Huawei GOBE JavaScript SDK

此目录包含华为联机对战服务官方 JavaScript SDK **14.0.1.300** 的原始文件，未修改：

- `GOBE.js`：浏览器 UMD 脚本，加载后提供 `globalThis.GOBE`。
- `GOBE.d.ts`：官方 TypeScript 类型声明，供核对 API 使用。

本项目从同级 `testLianji/vendor/` 复用上述文件，未修改 SDK 代码。该版本是固定依赖；不表示当前最新版本。SDK 的版权与使用条款归华为所有，请以华为开发者网站的 SDK 协议为准。参考项目提供的下载包中仅包含 `GOBE.js`、`GOBE.d.ts` 和 Android 使用的 `endpoint-cert.cer`，没有独立许可证或开源声明文件。本 Web 游戏不使用 Android 证书。

## 来源

- [华为官方 JS SDK 下载页](https://developer.huawei.com/consumer/cn/doc/AppGallery-connect-Library/gameobe-sdkdownload-jssdk-0000001226603167)
- [官方 14.0.1.300 ZIP](https://contentcenter-vali-drcn.dbankcdn.cn/pvt_2/DeveloperAlliance_package_901_9/f0/v3/mJWhluP0SEujpCcIbxdAqw/gameobesdk-14.0.1.300.zip?HW-CC-KV=V1&HW-CC-Date=20240419T025100Z&HW-CC-Expire=315360000&HW-CC-Sign=45E26808D9842442ABADC565803A95CBBAC88FF35E4FCF3B6FDF9EB27F277A7B)
- [华为官方示例仓库](https://github.com/AppGalleryConnect/agc-GameOBE-demos)

复用日期：2026-11-05。当前文件与参考项目逐字节一致；Git 检出时的换行转换可能影响文件摘要。

## 接口注意事项

- 初始化成功以 `client.onInitResult(0)` 为准；`client.init()` 的 Promise 完成不等于收到登录成功回执。
- `client.createRoom()` / `client.joinRoom()` 返回 `Room` 后仍应监听 `client.onJoinRoomFailed` / `room.onJoinFailed`，处理长连接加入失败的回执。
- `room.sendToClient({type: 0, msg})` 向包括发送者在内的房间成员广播；发送失败通过 `room.onSendToClientFailed` 通知。
- `client.destroy()` 返回 Promise，应等待完成后再重新创建客户端。
- 同一页面使用单个 `Client`；两个浏览器页签应使用不同 `openId` 来测试双人联机。
