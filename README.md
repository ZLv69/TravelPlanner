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

## 正式发布

如果要通过互联网把网址发给用户，请将服务部署到云服务器，并通过 Caddy、Nginx 等反向代理配置域名和 HTTPS。PWA 在 HTTPS 下可以获得完整的安装和离线能力。

生产环境应当：

- 使用 HTTPS；
- 备份 `storage/`；
- 在系统管理中按需关闭公开注册，改用协作链接邀请；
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
