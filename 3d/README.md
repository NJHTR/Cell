# Cell UI · 3D 资产（Blender / Cycles）

用 **Blender 4.5 LTS** 脚本建模、Cycles（OptiX GPU）渲染生成的 Cell UI 液态玻璃 3D 资产，原始模型与导出文件都在这里；首页 Hero / 底部 CTA 使用 `site/assets/3d/` 里的透明 WebP 渲染图，实验场 01 使用 `site/experiment/assets/studio/` 的影棚全画幅渲染、`site/experiment/assets/device/` 的概念手机透明抠像与 `site/experiment/assets/exploded/` 的拆解序列。

![3D glass kit](../docs/images/3d-kit-dark.webp)

## 模型清单

| 资产 | 说明 | 模型文件 | 透明渲染图 |
|---|---|---|---|
| `cell-emblem` | 品牌徽标：圆角玻璃方块 + 凸起四角星 | `glb/obj/stl/blend` | `site/assets/3d/emblem-hero.webp`、`cta-emblem.webp` |
| `glass-button` | 液态玻璃胶囊按钮（含磨砂标签） | `glb/obj/stl` | `site/assets/3d/glass-button.webp` |
| `glass-switch` | 液态玻璃开关（蓝色玻璃轨道 + 陶瓷球形旋钮） | `glb/obj/stl` | `site/assets/3d/glass-switch.webp` |
| `glass-slider` | 液态玻璃滑块（磨砂轨道 + 蓝色填充 + 球形旋钮） | `glb/obj/stl` | `site/assets/3d/glass-slider.webp` |
| `glass-lens` | 抛光玻璃透镜球 | `glb/obj/stl` | `site/assets/3d/glass-lens.webp` |
| `glass-panel` | 液态玻璃面板（含磨砂条 + 蓝色圆点） | `glb/obj/stl` | `site/assets/3d/glass-panel.webp` |
| `glass-kit` | 组合场景：徽标 + 镜片 + 按钮 + 开关 + 滑块 | `glb/glass-kit.glb` | `site/assets/3d/hero-kit.webp`、`docs/images/3d-kit-dark.webp` |
| `apple-devices` | 按 Apple 官方尺寸图建模的真实设备：iPhone 18 Pro Max、iPhone Duo（折叠态）、MacBook Pro 16、Apple Watch Series 12 46mm；毫米级尺寸见 `docs/research/apple-dimensional-drawings.md` | `scripts/blender/build_apple_devices.py` | `site/experiment/assets/devices/*.webp`（7 张，RGBA 透明底） |
| `studio-kit` | 影棚级液态玻璃组件组：Emblem / Switch / Button / Slider / Lens / Panel / Dock / Search + Hero 组合；超椭球果冻体、磨砂内嵌、3D 浮雕文字、星标 / 放大镜 / Dock 图标，带抛光地面倒影、渐变背景墙与条形柔光箱（Khronos PBR Neutral + 景深 + 泛光） | `glb/studio-kit.glb`、`blend/studio-kit.blend` | `site/experiment/assets/studio/*.webp`（8 个单件 + Hero，全画幅） |
| `device-kit` | 按 Apple 官方尺寸图建模的 iPhone 18 Pro Max（163.43 × 77.98 × 8.75 mm）：钛金属中框、6.9″ 活跃屏 + 灵动岛、全宽相机台阶三摄 / 闪光灯 / LiDAR、侧键 + 相机控制键、USB-C / 扬声器 / 麦克风；4 个影棚机位；On Device 连续序列（30 帧：Hero 机位 → 正面 → 锁屏特写 → 绕轴翻到背面）；拆解序列（40 帧：整机旋转平移 + 相机环绕推拉 + 分层倾斜展开 + 相机台阶翻转） | `glb/device-kit.glb`、`blend/device-kit.blend` | `site/experiment/assets/device/{phone-hero,phone-front,phone-screen,phone-back}.webp`（1280×1600，RGBA 透明底）；`site/experiment/assets/journey/frame-01..30.webp`（1024×1280）；`site/experiment/assets/exploded/frame-01..40.webp`（1200×1200）、`layers/{screen,frame,back,camera}.webp`（1000×1000）与 `meta.json` 图层锚点 |

目录结构：

```
3d/
├── glb/        # glTF 2.0 二进制（含 Principled 材质，玻璃使用 KHR_materials_transmission）
├── obj/        # 通用网格（不含材质）
├── stl/        # 3D 打印网格（不含材质）
├── blend/      # Blender 源文件（cell-emblem.blend / hero-kit.blend / studio-kit.blend / device-kit.blend）
└── README.md
```

> 单个资产统一以「X 为宽、Y 为高、Z 为正面」建模；组合场景 `glass-kit.glb` 保留了各自的摆放与朝向。

## 设计说明

- **玻璃材质**：Principled BSDF，Transmission = 1.0、IOR 1.45–1.5、Roughness 0.012–0.03、Coat 0.5+；刻度蓝 / 磨砂白两套变体。
- **摄影棚环境**：渐变 World（冷白 → 深蓝 → 暖橙）作为玻璃的反射/折射来源，画面背景透明（`film_transparent`），可直接叠在浅色或深色页面上。
- **圆形与圆角**：圆角方块使用 Cube + Bevel（16 段）得到连续鹅卵石曲面；按钮 / 开关 / 滑块轨道使用 2D 胶囊截面挤出 + 小倒角，保证边缘高光干净。
- **四角星**：曲边四角星（二次贝塞尔采样）挤出 + 倒角，使用微发光陶瓷材质，保证在透明玻璃上仍是视觉焦点。

## 重新生成

```bash
# 需要 Blender 4.5+（自带 Cycles 即可，无需任何第三方 Python 包）
BLENDER_BIN="/path/to/blender" npm run render:3d
```

脚本会依次运行：

- `scripts/blender/build_emblem.py` —— 建模 `cell-emblem`，导出 glb/obj/stl/blend，渲染 `emblem-hero.webp` 与 `docs/images/3d-emblem.webp`
- `scripts/blender/build_glass_kit.py` —— 建模 button / switch / slider / lens / panel，导出全部模型，渲染单件透明图、`hero-kit.webp`、`cta-emblem.webp` 与 `docs/images/3d-kit-dark.webp`
- `scripts/blender/common.py` —— 公共库（材质、灯光、相机、胶囊/星形建模、导出与渲染封装）
- `scripts/blender/studio_common.py` —— 影棚级渲染库：超椭球建模、玻璃 / 磨砂 / 立体材质、隐藏渐变背景墙、反光深色地面、条形柔光箱、自动构图相机、景深与泛光合成
- `scripts/blender/build_studio_kit.py` —— 实验场 01 的 8 个组件单件与 Hero 组合；输出 `site/experiment/assets/studio/*.webp`，并保存 `3d/blend/studio-kit.blend` 与 `3d/glb/studio-kit.glb`
- `scripts/blender/assets/studio-bg.jpg` —— 手绘渐变影棚背景（可由 `node scripts/blender/make_studio_bg.mjs` 重新生成，需 Playwright）
- `scripts/blender/build_device.py` —— 概念手机建模与 4 机位透明底渲染（`phone-hero / phone-front / phone-screen / phone-back`，`film_transparent` RGBA；`TRANS=0` 可切回带背景版本），保存 `device-kit.blend` 与 `device-kit.glb`
- `scripts/blender/build_journey.py` —— On Device 连续序列：与 `build_device.py` 的 hero / front / screen / back 同机位起步，13 个姿态参数（整机旋转、相机目标与取景、仰角、margin、景深、焦距）分段平滑插值渲染 30 帧透明底 4:5 序列 `site/experiment/assets/journey/frame-01..30.webp`；`PREVIEW=1` 输出 7 个关键时刻小样到 `scripts/.site-preview/journey/`
- `scripts/blender/build_exploded.py` —— 复用 `build_device.build_phone()` 渲染拆解序列：关键帧编排整机旋转（Rx/Ry/Rz）、平移与相机环绕（方位角/仰角）、缩放（margin 放大→拉远→推近）；四层按各自时间窗位移 + 局部倾斜展开，三摄模组翻转 180° + 放大 1.46×，三块对镜头不可见的前置柔光板补光；每帧按当前姿态包围盒自动构图；输出 `site/experiment/assets/exploded/frame-01..40.webp`、`layers/*.webp` 与 `meta.json`（每帧四层包围盒中心投影锚点）。`PREVIEW=1` 输出 7 个时间点小样到 `scripts/.site-preview/exploded/`，`META_ONLY=1` 只重算 `meta.json`，`SKIP_LAYERS=1` 只重渲帧序列，帧数常量 `N_FRAMES`（默认 40，需与 `experiment.js` 的 `EX_N` 保持一致）
- `scripts/blender/assets/phone-screen.jpg` —— 手机锁屏 UI 贴图（`node scripts/blender/make_phone_screen.mjs` 用 Playwright 渲染生成）

默认使用 Cycles GPU（优先 OptiX，失败回退 CPU）；`render:3d` 会依次运行全部 `build_*.py`（含影棚套件），约 5–7 分钟完成全部导出与渲染；也可单独运行 `blender.exe -b --python scripts/blender/build_device.py` 或 `build_studio_kit.py`（设置 `PREVIEW=1` 输出小样到 `scripts/.site-preview/studio/`，`ONLY=switch,hero` 只渲染指定对象）。

## 许可

与本项目一致，采用 [MIT](../LICENSE)；模型、脚本与渲染图均为 Cell UI 原创生成。
