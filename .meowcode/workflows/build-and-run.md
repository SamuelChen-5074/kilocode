# Meow Code 编译运行指南

本指南介绍如何编译和运行 Meow Code 项目。

## 环境要求

- **Node.js**: v20.20.0（参考 [`.nvmrc`](../.nvmrc)）
- **pnpm**: v10.8.1（参考 [`package.json`](../package.json)）

### 安装 pnpm

如果系统中没有安装 pnpm，可以使用以下任一方式：

**方式 1：使用 npm 安装**

```bash
npm install -g pnpm
```

**方式 2：使用 Corepack（推荐）**

```bash
corepack enable pnpm
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 构建扩展

```bash
pnpm build
```

构建完成后，`.vsix` 文件将生成在 `bin/` 目录中。

### 3. 运行扩展

在 VS Code 中：

1. 按 `F5` 或点击左侧"运行和调试"按钮（ Ctrl+Shift+D ）
2. 在顶部下拉菜单中选择 "Run Extension" 配置
3. 点击绿色的"启动调试"按钮（或按 F5）
4. **一个新的 VS Code 窗口会弹出**，其中已加载 Meow Code 扩展
5. 在新窗口中，点击左侧活动栏中的 **Meow Code 图标**（或按 Ctrl+Shift+A ）打开扩展

## 可用命令

| 命令               | 说明                                 |
| ------------------ | ------------------------------------ |
| `pnpm install`     | 安装所有依赖                         |
| `pnpm build`       | 构建 VS Code 扩展（生成 .vsix 文件） |
| `pnpm lint`        | 运行 ESLint 代码检查                 |
| `pnpm check-types` | TypeScript 类型检查                  |
| `pnpm test`        | 运行所有测试                         |
| `pnpm format`      | 格式化代码                           |
| `pnpm clean`       | 清理构建产物                         |
| `pnpm cli:dev`     | 运行 CLI 开发模式                    |
| `pnpm cli:run`     | 运行 CLI                             |
| `pnpm bundle`      | 捆绑扩展                             |
| `pnpm vsix`        | 构建 VS Code 扩展包                  |

## 开发模式

### 热重载

- **Webview UI 更改**: 会自动更新，无需重启
- **核心扩展代码更改**: 会自动重新加载扩展主机

在开发模式（`NODE_ENV="development"`）下，修改核心代码会触发 `workbench.action.reloadWindow` 命令，无需手动启动/停止调试器。

### 本地后端测试

要测试扩展连接到本地 Meow Code 后端：

1. 在 `http://localhost:3000` 启动本地后端
2. 使用 "Run Extension [Local Backend]" 启动配置
3. 按 `F5` 开始调试

## 构建产物

- **VS Code 扩展**: `bin/meow-code-<version>.vsix`
- **CLI**: `cli/dist/index.js`

## 关于 `http://localhost:5173/` 没有显示内容的说明

**这是正常现象**。Meow Code 是一个 VS Code 扩展，不是独立的 Web 应用。`webview-ui` 目录中的 React 应用是构建后嵌入到 VS Code 扩展中的，不能直接通过 HTTP 访问。

### 如何开发 Webview UI

如果您想开发 Webview UI 并查看实时效果，需要：

1. **启动 VS Code 扩展调试器**：

    - 按 `F5` 启动扩展调试
    - 扩展会在新的 VS Code 窗口中加载

2. **打开 Meow Code 侧边栏**：

    - 点击左侧活动栏中的 Meow Code 图标
    - 或使用命令面板 `Ctrl+Shift+P`，输入 "Meow Code: Open"

3. **查看 Webview UI**：
    - Webview UI 会显示在侧边栏中
    - 修改 `webview-ui/src/` 中的代码会自动热重载

### 如果需要独立的 Webview 开发服务器

如果需要在浏览器中单独查看 Webview UI（例如进行 E2E 测试），可以：

1. 在 `webview-ui` 目录中运行：

    ```bash
    cd webview-ui
    pnpm dev
    ```

2. 访问 `http://localhost:5173/` 查看开发服务器

3. **注意**：这种方式需要手动配置才能正确加载 VS Code API 模拟，主要用于开发目的。

## 常见问题

### 1. 扩展未加载

检查 VS Code 开发者工具（Help > Toggle Developer Tools）中的错误。

### 2. Webview 未更新

尝试重新加载窗口（Developer: Reload Window）。

### 3. 构建错误

确保所有依赖已安装：`pnpm install`

### 4. Ripgrep 缺失

扩展捆绑了 `@vscode/ripgrep`，如果二进制文件缺失，会回退到 `PATH` 中的 `rg`（macOS 上常见于 `/opt/homebrew/bin/rg`）或 `RIPGREP_PATH` 设置的路径。

## 相关文档

- [`DEVELOPMENT.md`](../DEVELOPMENT.md) - 完整的开发指南
- [`AGENTS.md`](../AGENTS.md) - 项目规则和规范
- [`CONTRIBUTING.md`](../CONTRIBUTING.md) - 贡献指南
