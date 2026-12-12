# MEI 中转

自托管的 OpenAI 兼容 API 网关，提供接入指南、模型广场、用量看板和密钥管理。使用 New API、Astro Starlight、Nginx 和 SQLite。

## 本地启动

安装 Docker 和 Docker Compose。在项目目录运行 `docker compose up --build -d`，打开 [初始化页面](http://localhost:8080/setup)，创建自己的管理员。然后在控制台的「渠道」添加自己的上游地址、密钥和模型，在「API 密钥」创建客户端密钥。默认 API 地址为 `http://localhost:8080/v1`。指南中的模型 ID 是示例，按自己的渠道填写。

## 环境变量

默认值可直接启动。需要自定义时，将 `.env.example` 复制成 `.env`。`MEI_BIND` 和 `MEI_PORT` 设置监听地址与端口，`PUBLIC_ORIGIN` 设置页面和文档展示的访问地址，改后重新构建。`SESSION_SECRET` 用 `openssl rand -hex 32` 生成并持久保存。`TZ` 设置时区。

## 部署

将 HTTPS 反向代理接到本机的 Compose 端口。把 `PUBLIC_ORIGIN` 和 `SESSION_COOKIE_TRUSTED_URL` 设置为外部 HTTPS 源，设置 `SESSION_COOKIE_SECURE=true`，并配置独有的 `SESSION_SECRET`。运行 `docker compose up --build -d` 后，在控制台将服务器地址设置为自己的域名。备份 `.env` 和 `data/`，其中包含本站的配置和 SQLite 数据。
