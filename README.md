# <img src="site/public/_relay-site/relay-logo-v1.svg" width="32" height="32" alt=""> MEI 中转

自托管的 OpenAI 兼容 API 网关，让 Codex CLI、OpenClaw 和其他客户端通过同一个地址接入模型。提供模型广场、用量看板和密钥管理，基于 New API、Astro Starlight、Nginx 和 SQLite。

[在线预览](https://meiyang886.top/) · [界面预览](#界面预览) · [接入指南](https://meiyang886.top/guide/) · [本地启动](#本地启动)

## 界面预览

[![MEI 中转首页，展示连接地址、示例模型和兼容接口](docs/home-preview.jpg)](docs/home-preview.jpg)

<p align="center">
  <a href="docs/models-preview.jpg"><img src="docs/models-preview.jpg" width="49%" alt="模型广场，展示模型筛选和输入、输出定价"></a>
  <a href="docs/guide-preview.jpg"><img src="docs/guide-preview.jpg" width="49%" alt="接入指南，展示连接参数与 Codex CLI 配置"></a>
</p>

## 本地启动

1. 🐳 **克隆并启动**（需 Docker 和 Docker Compose）

   ```bash
   git clone https://github.com/my1243762750/mei-api-relay.git
   cd mei-api-relay
   docker compose up --build -d
   ```

2. 👤 **创建管理员**，打开 [初始化页面](http://localhost:8080/setup)。
3. 🔌 **添加上游**，在「渠道」填写上游地址、密钥和模型。
4. 🔑 **接入客户端**，在「API 密钥」生成密钥。填入密钥、已启用的模型 ID 和 `http://localhost:8080/v1`。

## 环境变量

⚙️ 本地可直接用默认值。自定义时，把 [`.env.example`](.env.example) 复制为 `.env`。

| 变量 | 用途 |
| --- | --- |
| `MEI_BIND`、`MEI_PORT` | 监听地址和端口 |
| `PUBLIC_ORIGIN` | 对外访问地址，修改后重新构建 |
| `SESSION_SECRET` | 用 `openssl rand -hex 32` 生成并保存 |
| `TZ` | 时区 |

## 部署

1. 🔒 **先初始化**，按上面的本地步骤创建管理员。
2. 📝 **配置 `.env`**，换成自己的域名，并生成独有的 `SESSION_SECRET`。

   ```dotenv
   PUBLIC_ORIGIN=https://relay.example.com
   SESSION_COOKIE_TRUSTED_URL=https://relay.example.com
   SESSION_COOKIE_SECURE=true
   ```

3. 🌐 **接入 HTTPS**，运行 `docker compose up --build -d`，将 HTTPS 反代到 `127.0.0.1:8080`，在控制台填写对外服务器地址。
4. 💾 **备份** `.env` 和 `data/`，保留配置和 SQLite 数据。
