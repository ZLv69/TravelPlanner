# 西安之旅

一个以中文为默认语言、适合手机访问和多人协作的旅行规划系统。本项目基于开源项目 [TRIP](https://github.com/itskovacs/trip) 二次开发。

## 主要能力

- 用户名注册和登录，每位同行伙伴拥有独立账号
- 按天维护西安行程、地点、时间、备注、预订、清单和附件
- 地图与行程计划联动
- 通过用户名邀请已有用户
- 生成“一键协作链接”：新用户注册后直接加入，已有用户登录后直接加入
- 协作链接 30 天有效，可以随时撤销或重新生成
- 响应式移动端界面和 PWA，可添加到手机主屏幕
- 数据保存在本地 SQLite 数据库中

## 使用 Docker 启动（推荐）

需要安装 Docker Desktop。进入本目录后运行：

```bash
docker compose up --build -d
```

启动后：

- 当前电脑访问：`http://localhost:8080`
- 同一 Wi-Fi 下的手机访问：`http://电脑的局域网IP:8080`

第一次注册的用户会自动成为管理员，并获得预置的“西安之旅”。在行程的成员管理中生成协作链接并发送给同行伙伴即可。

停止服务：

```bash
docker compose down
```

数据保存在 `storage/`，更新或重建容器不会删除行程数据。

## 跨地区私密协作（推荐）

项目已经准备好使用 **Cloudflare Tunnel + Cloudflare Access**。它会把当前电脑上的系统通过 HTTPS 安全地提供给异地搭子，不需要公网 IP、路由器端口映射或云服务器。访问者只需使用手机浏览器和邮箱验证码，无需安装额外客户端。

这套方案有两道门：

1. Cloudflare Access 只允许白名单中的邮箱打开网站；
2. 进入网站后，搭子还要通过行程邀请链接注册或登录，才会加入“西安之旅”。

### 一次性配置

需要一个已接入 Cloudflare 的域名，以及一个 Cloudflare Zero Trust 账号。

1. 在 Cloudflare Zero Trust 的 **Networks → Tunnels** 中新建 Tunnel，例如 `xian-trip`，选择 Docker，并复制生成的 Tunnel Token。
2. 给该 Tunnel 添加 Public Hostname，例如 `trip.example.com`，Service 填写 `http://app:8000`。
3. 在 **Access → Applications** 中为同一个域名新建 Self-hosted 应用。
4. 启用 One-time PIN（邮箱验证码），在 Access Policy 中使用 **Emails** 条件逐个填写搭子的邮箱地址。
5. 复制配置模板并填写真实域名和 Token：

```powershell
Copy-Item .env.remote.example .env.remote
notepad .env.remote
```

`.env.remote` 示例：

```dotenv
PUBLIC_URL=https://trip.example.com
CLOUDFLARE_TUNNEL_TOKEN=你的TunnelToken
```

> 不要把策略设为 `Everyone`，也不要只设置“允许 One-time PIN 登录”而不限制邮箱；这两种配置都会让任意拥有邮箱的人尝试访问。`.env.remote` 已被 Git 忽略，不要把 Token 发给其他人。

### 启动远程协作

```powershell
docker compose -f docker-compose.yml -f docker-compose.remote.yml --env-file .env.remote up --build -d
```

之后你可以继续在本机打开 `http://localhost:8080`。进入“西安之旅”的成员管理，生成协作链接并发给白名单里的搭子。即使链接是在本机复制的，系统也会自动生成 `PUBLIC_URL` 对应的远程地址。

搭子的操作流程非常短：打开链接 → 输入邮箱验证码 → 注册用户名或登录 → 自动加入行程。所有人操作的是同一份行程数据；一人保存后，其他人刷新页面即可看到更新。

停止远程入口但保留数据：

```powershell
docker compose -f docker-compose.yml -f docker-compose.remote.yml --env-file .env.remote down
```

### 日常安全建议

- 只把需要加入的邮箱放进 Access 白名单，人员变化时及时移除；
- 在成员管理中撤销不再使用的邀请链接；
- 定期备份 `storage/`；
- 电脑关机、Docker Desktop 退出或 Tunnel 停止时，异地访问会暂时中断；
- 不要直接暴露数据库或 `storage/` 目录。

## 本地开发

前端位于 `src/`，使用 Angular；后端位于 `backend/`，使用 FastAPI 和 SQLite。

前端：

```bash
cd src
npm ci
npm start
```

后端：

```bash
cd backend
python -m venv .venv
.venv/Scripts/pip install -r trip/requirements.txt
.venv/Scripts/fastapi dev trip/main.py
```

## 开源许可

本项目沿用上游 TRIP 的 MIT License。原项目作者与许可信息见 [license.txt](license.txt)。
