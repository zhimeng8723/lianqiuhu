# Huawei GOBE JavaScript SDK

此目录从同仓库 `games/thunder-wing/multiplayer/vendor/` 复用华为联机对战服务 JavaScript SDK **14.0.1.300**，原始来源记录见 `games/testLianji/vendor/`。复制时与参考项目文件逐字节一致，未修改 SDK 代码：

- `GOBE.js`：浏览器 UMD 脚本，加载后提供 `globalThis.GOBE`。
- `GOBE.d.ts`：官方 TypeScript 类型声明，供核对 API 使用。

该版本用于本游戏的固定依赖；不表示当前最新版本。SDK 的版权与使用条款归华为所有，请以华为开发者网站的 SDK 协议为准。参考项目记录的下载包仅包含 `GOBE.js`、`GOBE.d.ts` 和 Android 使用的 `endpoint-cert.cer`，没有独立许可证或开源声明文件。本游戏不使用 Android 证书。

## 来源

- [华为官方 JS SDK 下载页](https://developer.huawei.com/consumer/cn/doc/AppGallery-connect-Library/gameobe-sdkdownload-jssdk-0000001226603167)
- [官方 14.0.1.300 ZIP](https://contentcenter-vali-drcn.dbankcdn.cn/pvt_2/DeveloperAlliance_package_901_9/f0/v3/mJWhluP0SEujpCcIbxdAqw/gameobesdk-14.0.1.300.zip?HW-CC-KV=V1&HW-CC-Date=20240419T025100Z&HW-CC-Expire=315360000&HW-CC-Sign=45E26808D9842442ABADC565803A95CBBAC88FF35E4FCF3B6FDF9EB27F277A7B)
- [华为官方示例仓库](https://github.com/AppGalleryConnect/agc-GameOBE-demos)

本次复用日期：2026-11-06。本次没有重新下载或核验官方 ZIP；以上链接沿用参考项目记录的原始来源。

以下为本仓库文件转换为 LF 换行后的 SHA-256。Git 换行转换可能改变工作区文件的字节与直接计算的哈希；校验时应先将 CRLF 规范化为 LF。

| 文件 | SHA-256 |
| --- | --- |
| `GOBE.js` | `191e4006f3d70a506f838c82ae43af807a0f14e278c8f70e3c6cd4f583dff7b7` |
| `GOBE.d.ts` | `55742a60eb8c2c427865d71f547c9501573413ed30a584ef2d990c201634bc75` |

## 接口注意事项

- 初始化成功以 `client.onInitResult(0)` 为准；`client.init()` 的 Promise 完成不等于收到登录成功回执。
- `client.createRoom()` / `client.joinRoom()` 返回 `Room` 后仍应监听 `client.onJoinRoomFailed` / `room.onJoinFailed`，处理长连接加入失败的回执。
- `room.sendToClient({type: 0, msg})` 向包括发送者在内的房间成员广播；发送失败通过 `room.onSendToClientFailed` 通知。
- `client.destroy()` 返回 Promise，应等待完成后再重新创建客户端。
- 同一页面使用单个 `Client`；两个浏览器页签应使用不同 `openId` 来测试双人联机。
