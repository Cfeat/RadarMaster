# RadarMaster

手填或导入 Excel，生成可切换风格的对照雷达图。

## 网页开发

```bash
npm install
npm run dev
```

## Windows 桌面版

```bash
# 开发（同时启动 Vite + Electron 窗口）
npm run dev:desktop

# 打包安装包 + 绿色版（输出到 release/）
npm run build:desktop
```

打包完成后在 `release/` 目录可见：

- `RadarMaster-1.0.0-win-x64.exe` — **NSIS 安装包**（可改安装目录、生成快捷方式「RadarMaster」）
- `RadarMaster-1.0.0-portable.exe` — **免安装绿色版**

若打包时报 `EPERM`（多见于杀毒/索引占用 `release/`），可改输出到临时目录后再拷回：

```powershell
npx electron-builder --win --config.directories.output=C:/Temp/radarmaster-release
```

桌面图标与网页一致：由 `public/favicon.svg` 生成 `build/icon.ico`（打包时自动执行 `npm run make:icon`），窗口与安装包/快捷方式都会使用该图标。

## 要点

- 默认一组双人对照；可「+ 分组」，用左右箭头切换
- 相对刻度：各维以全部组中的最高值为上限
- 系列颜色可自选（默认蓝 / 红）
- 轴外标注双方数值
- 重置：本组 / 全部
- **风格（默认简约）**：简约 / 赛博 / 复兴 / 水墨 / 极光 / 磁带 / 深海 / 林间
- **DIY**：上传背景与图层、调整、边框/文字/形状；图层列表与属性面板，网格吸附
- 仅「数据/导入」有面板框，可收起；雷达图无框、居中放大完整显示
