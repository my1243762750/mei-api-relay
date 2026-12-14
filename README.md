# <img src="site/public/_relay-site/relay-logo-v1.svg" width="32" height="32" alt=""> MEI 中转

自托管的 OpenAI 兼容 API 网关，让 Codex CLI、OpenClaw 和其他客户端通过同一个地址接入模型。提供模型广场、用量看板和密钥管理，基于 New API、Astro Starlight、Nginx 和 SQLite。

[在线预览](https://meiyang886.top/mei-relay/) · [界面预览](#界面预览) · [接入指南](https://meiyang886.top/guide/) · [本地启动](#本地启动)

## 界面预览

[![MEI 中转首页，展示连接地址、示例模型和兼容接口](docs/home-preview.jpg)](docs/home-preview.jpg)

<p align="center">
  <a href="docs/models-preview.jpg"><img src="docs/models-preview.jpg" width="49%" alt="模型广场，展示模型筛选和输入、输出定价"></a>
  <a href="docs/guide-preview.jpg"><img src="docs/guide-preview.jpg" width="49%" alt="接入指南，展示连接参数与 Codex CLI 配置"></a>
</p>

## 本地启动

1. 🐳 **克隆并启动**（需 Docker Compose v2，首次构建需访问 GitHub、Docker Hub、npm 和 Go 模块源）

   ```bash
   git clone https://github.com/my1243762750/mei-api-relay.git
   cd mei-api-relay
   docker compose up --build --wait
   ```

   命令会等待服务就绪。若 npm 下载失败，可在 `.env` 里把 `NPM_REGISTRY` 设为可信且 Docker 能访问的镜像源后重试。

2. 👤 **创建管理员**，打开 [初始化页面](http://localhost:8080/setup)。若启动检查失败，运行 `docker compose logs --tail=50 gateway portal`。
   开放客户注册时，配置 Resend 或 SMTP，并开启注册、密码注册和邮箱验证。客户在登录页验证邮箱，首次登录自动建号，管理员仍可用密码登录。

3. 🔌 **配置模型**，在「渠道」添加上游地址、密钥和模型，再到「系统设置 → 计费 → 模型定价」补齐自定义模型的价格。

   OpenAI 类型渠道会自动拼接 `/v1/...`，上游地址示例为 `https://api.openai.com`。

4. 🔑 **接入客户端**，在「API 密钥」生成与渠道同分组的密钥。客户端填写该密钥、自己配置的模型 ID 和 `http://localhost:8080/v1`。
5. ✅ **验证接入**，在 Bash 中运行下面的命令并输入密钥。确认返回自己的模型 ID，再用客户端发一条测试消息。

   ```bash
   (
     read -rsp 'MEI API Key: ' MEI_API_KEY || exit
     printf '\n'
     curl -fsS http://localhost:8080/v1/models \
       -H "Authorization: Bearer $MEI_API_KEY"
   )
   ```

## 环境变量

⚙️ 本地可直接用默认值。自定义时，把 [`.env.example`](.env.example) 复制为 `.env`。

| 变量 | 用途 |
| --- | --- |
| `MEI_BIND`、`MEI_PORT` | 监听地址和端口。修改端口后，同步调整本地示例中的 `8080` |
| `PUBLIC_ORIGIN` | 默认 `http://localhost:<MEI_PORT>`。部署时填外部 HTTPS 地址，无路径或尾部斜杠 |
| `NPM_REGISTRY` | 前端构建的 npm 源，默认 `https://registry.npmjs.org/` |
| `MEI_TRUSTED_EDGE_IP` | 可选。仅当入口由可信反代独占时，填 portal 实际看到的反代来源 IP，使限流按客户 IP 计数 |
| `SESSION_SECRET` | 用 `openssl rand -hex 32` 生成并保存 |
| `TZ` | 时区 |

## 部署

1. 🔒 **先初始化**，在服务器上克隆并启动项目。在自己的电脑执行 `ssh -N -L 8080:127.0.0.1:8080 用户名@服务器地址`，保持终端打开，再访问 [初始化页面](http://localhost:8080/setup) 创建管理员。
2. 📝 **配置 `.env`**，复制 `.env.example`，换成自己的 HTTPS 域名，并将 `openssl rand -hex 32` 的输出填入 `SESSION_SECRET`。

   ```dotenv
   PUBLIC_ORIGIN=https://relay.example.com
   SESSION_COOKIE_TRUSTED_URL=https://relay.example.com
   SESSION_COOKIE_SECURE=true
   ```

3. 🌐 **接入 HTTPS**，运行 `docker compose up --build --wait`。域名解析到服务器并配置证书后，将 HTTPS 反代到 `127.0.0.1:8080`。
4. ✅ **用域名复验**，登录控制台，将「服务器地址」设为 `PUBLIC_ORIGIN`，再把本地验证命令的地址替换成 `https://自己的域名/v1/models`。
5. 💾 **备份**，用 `docker compose stop gateway` 暂停 API 服务，复制 `.env` 和整个 `data/` 目录，再运行 `docker compose start gateway`。

<details>
<summary>展开 Nginx HTTPS 示例</summary>

换成自己的域名和证书路径，通过 `nginx -t` 后重载。使用自定义 `MEI_PORT` 时，同步修改 `proxy_pass`。

```nginx
server {
    listen 443 ssl;
    server_name relay.example.com;
    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;
    client_max_body_size 64m;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 900s;
    }
}
```

用两个不同公网出口各访问一次，经 `docker compose logs portal` 确认记录的是各自的 IP。修改 `MEI_TRUSTED_EDGE_IP` 后重新构建。

</details>
