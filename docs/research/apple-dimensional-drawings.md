# Apple 官方尺寸图拆解与建模记录

资料来源：
- 官网索引：<https://developer.apple.com/accessories/dimensional-drawings/>（本机访问受限，未抓取；页面列出更多配件尺寸图）
- 用户提供的 4 份 2026 版 PDF（原始文件在桌面，文本抽取保存在本地 gitignore 的 `scripts/.site-preview/apple-docs/`，不入库）：
  - `iphone-18-pro-max.pdf`（5 页，2026-09-09）
  - `iphone-duo.pdf`（8 页，2026-09-09）
  - `macbook-pro-16-inch.pdf`（4 页，2026-10-28）
  - `apple-watch-series-12-46mm.pdf`（3 页）

PDF 用本机 Chrome PDF 查看器（Playwright `channel: chrome` + `#page=N&zoom=…`）逐页截图读图；原件含 Apple 保密声明，不复制进仓库，只记录建模所需尺寸。

## 提取的尺寸（mm）

### iPhone 18 Pro Max
| 项目 | 数值 |
|---|---|
| 机身 | 163.43（长）× 77.98（宽）× 8.75（厚） |
| 屏幕活跃区 | 156.31 × 72.86；外框到活跃区四周边宽 2.56 |
| 盖板玻璃 | 161.03 × 75.58 |
| 相机台阶 | 背板到台阶 2.78；台阶到后摄玻璃再凸出 2.11 |
| 后摄布局 | 三枚大镜（左列上下 + 中列）、右侧闪光灯 / LiDAR / 麦克风；宽幅圆角相机台阶（R11.70 / R11.96 / R14.00） |
| 其他 | 右侧相机控制键（25.00 长 keepout、4X R2.20）；左侧操作键 + 音量 ±；底部 USB-C（9.0 × 3.14 区域）+ 5 个扬声器孔（2X φ1.53 ports 等）+ 麦克风孔；正面居中药丸 |

### iPhone Duo（横向内折，建模取折叠态）
| 项目 | 数值 |
|---|---|
| 折叠态机身 | 84.10（宽）× 117.80（长）× 11.30（厚） |
| 展开内屏 | 164.60 × 117.80；周边边宽 3.15 |
| 外屏 | 活跃区 77.17 × 112.28；玻璃 79.93 × 115.04；外框到活跃区 3.06，到盖板玻璃 1.33 |
| 前摄 | φ6.07 开孔 |
| 后摄 | 横向双摄岛（背板左上），2 枚大镜 + 闪光灯 + 传感器 + 麦克风；镜片玻璃相对背板凸出约 2.459 |
| 铰链 | 折叠侧圆柱铰链脊（半径 ≈ 5.65） |

### MacBook Pro 16
| 项目 | 数值 |
|---|---|
| 机身 | 352.93（宽）× 244.23（深）；闭合厚 15.05（无脚垫）/ 17.61（含脚垫） |
| 脚垫 | 4 × φ21.20，距边 ~26.5 / 28.47 |
| 屏幕 | 活跃区约 344.20 × 223.52；顶部刘海（约 11.77 × 6.18 区域） |
| 接口 | 左：SD 卡、USB-C、HDMI；右：3.5 mm 耳机、2× USB-C、MagSafe；两侧 2× 散热孔 |
| 细节 | 屏盖厚 ~4.6；转轴位于后缘；键盘区 / 触控板 / 两侧扬声器格栅 |

### Apple Watch Series 12 46mm
| 项目 | 数值 |
|---|---|
| 表壳 | 40.58 × 46.84；含表冠宽 42.55 / 42.98 |
| 盖板玻璃 / 活跃区 | 38.60 × 44.84 / 32.45 × 36.69 |
| 厚度 | 背面平面到盖板玻璃 9.85；背面圆顶顶点到盖板玻璃 12.33（传感器圆顶凸出 ~2.48） |
| 表冠 | φ9.25 齿纹旋钮 / φ7.00 中心盖；中心 y ≈ +5.07，带橙色装饰环 |
| 侧键 | 中心 y ≈ −6.04，长 ~12.49，宽 2.68 |
| 背面 | 蓝宝石传感器圆顶 + 8 颗传感器 + 充电环 |
| 表带 | 上下弧形运动表带（宽 23，厚 2.8）+ 金属表耳连接件；底部表带 6 个调节孔 |

## 建模实现

`scripts/blender/build_apple_devices.py`（比例 `S = 0.025 BU/mm`，与概念手机同一量级；`PREVIEW=1` 输出小样，`ONLY=iphone|duo|macbook|watch` 单独渲染）：

- 通用构件：`slab()` 圆角矩形厚板（按 2D 圆角轮廓挤出 + Bevel 修改器）、`superquad` 机身 / 表壳、`rounded_plane` 屏幕（线性 UV 映射发光贴图）、`lens()` 镜头（金属环 torus + 玻璃球面 + 内芯）、`button()` 侧键、`curved_strap()` 圆弧扫出的表带。
- 模型：iPhone 18 Pro Max（钛金属中框 + 黑色前玻璃 + 活跃屏 + 灵动岛 + 深蓝背玻璃 + 全宽相机台阶 / 三摄 / 闪光灯 / LiDAR + 四侧键 + 相机控制键 + USB-C / 扬声器 / 麦克风）；iPhone Duo（折叠机身 + 右侧铰链脊 + 外屏 + φ6.07 开孔 + 左上双摄岛）；MacBook Pro 16（铝金属底座 + 4 脚垫 + 5 行 14 列键盘 + 空格 + 触控板 + 扬声器格栅 + 转轴 + 78° 立起的屏盖 / 刘海 / 屏幕 + 左右接口）；Apple Watch 46mm（圆角方表壳 + 盖板玻璃 / 表盘 + 齿纹表冠 + 橙色环 + 侧键 + 传感器圆顶 / 8 点 + 充电环 + 运动表带 / 表耳）。
- 贴图：`make_phone_screen.mjs`（复用）、`make_duo_screen.mjs`（772×1123 外屏）、`make_laptop_screen.mjs`（1280×830 桌面）、`make_watch_face.mjs`（640×724 表盘），输出到 `scripts/blender/assets/`。
- 渲染：`shoot()` 使用 `studio_common.reset_studio`（透明底、隐藏地面、前置柔光反射板、Khronos PBR Neutral、DOF），按世界包围盒自动构图；输出 7 张 RGBA 透明 WebP 到 `site/experiment/assets/devices/`：
  `iphone-18-pro-max-front/back.webp`、`iphone-duo-front/back.webp`、`macbook-pro-16.webp`、`watch-46-front/back.webp`。
- 未包含 Apple 标志（背面留白），仅按图纸还原外形与布局。

## 应用

- 2026-12-31：`build_device.build_phone()` 改为直接复用本页的 `build_iphone18()`，实验页的 Hero / On Device 30 帧 / 拆解 40 帧与 4 张隔离层特写全部按真实尺寸的 iPhone 18 Pro Max 重新渲染（见 CHANGELOG 最新条目）。
