# AccessLens Web V5

中文网页无障碍检测工作台，当前演示版仅允许上传 HTML；网址扫描、被测页面脚本和外部资源请求均被禁用。支持检测结果、人工复核、本地历史及 HTML、CSV、JSON 报告导出。检测结果需要人工复核，不代表 WCAG 认证。

本地运行：`npm ci`、`npx playwright install chromium`、`npm start`，访问 http://localhost:3000。上传上限 2 MiB，单进程同一时间只执行一项检测。

## Render

将私有仓库连接 Render，选择 Blueprint（`render.yaml`），或创建 Docker Web Service、选择 Free 实例，健康检查路径 `/health`。服务监听 `0.0.0.0:$PORT`。Dockerfile 通过 lockfile 安装 Playwright 1.66.1 及其 Chromium/Linux 依赖，非 root 运行并要求 Chromium 沙箱。若沙箱不可用，不应关闭沙箱绕过。容器及 Render 免费实例尚未实际验证；请先在受保护环境检查构建、内存、上传检测、截图和报告，再决定是否公开演示。浏览器运行不受信任的 HTML 仍有风险，当前限制不等于已证明的完整隔离。
