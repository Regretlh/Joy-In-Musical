# Joy-In-Musical 因楽聚

> **Where Passion Meets Journey. 因热爱而聚合：基于 WebGL 的跨城音乐剧出行与社交平台**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Cesium-61DAFB)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python-3776AB)

## 项目简介

**Joy-In-Musical** 是一个专为音乐剧爱好者打造的 **Web GIS 跨城观演决策平台**。

针对“跨城追剧”这一垂直场景，本项目创新性地融合了 **3D GIS**、**多源异构交通数据** 与 **实时票务爬虫** 技术。系统不仅能以沉浸式三维视角展示全国剧院分布，更能通过自研的 **Door-to-Door 联程规划算法**，为用户提供从“家门口”到“剧院座位”的精准出行方案，涵盖高铁与市内接驳，解决跨城观演中“时间难掌控、路线难规划”的痛点。

## 核心亮点

### 1. 沉浸式三维剧院地图

- 基于 **Cesium.js** 构建高精度数字地球，支持全国千余个剧院的空间分布可视化。
- 实现 **视口动态飞行 Fly-to** 与 **POI 空间交互**，点击剧院即可查看演出排期与周边环境。

### 2. 跨城“门到门”智能规划

- **异构路由算法**：打破传统地图 API 的限制，动态聚合 **铁路时刻表** 与 **市内公交/打车数据**。
- **多维决策**：支持按“总耗时最短”、“票价最低”或“出发时间”对跨城方案进行智能排序。
- **容错机制**：内置高可用地理编码服务，自动处理 API 异常与坐标漂移。

### 3. 分布式票务数据引擎

- 内置高并发爬虫模块，实时聚合全网音乐剧演出信息，包括卡司、票价及余票。
- 采用 **User-Agent 轮询池** 与 **自适应请求间隔** 策略，保障数据采集的稳定性与实时性。

## 技术栈

| 模块                 | 技术选型               | 核心用途                   |
| :------------------- | :--------------------- | :------------------------- |
| **Frontend**   | React 18, Vite         | 高性能单页应用框架         |
| **GIS Engine** | Cesium.js              | 三维地球渲染、空间坐标转换 |
| **UI Library** | Ant Design             | 现代化组件库与交互设计     |
| **Backend**    | Python 3.9+, FastAPI   | 高性能异步后端 API         |
| **Crawler**    | httpx, Requests        | 分布式数据采集与清洗       |
| **Routing**    | Amap API + Custom Algo | 跨城+同城 混合路径规划算法 |

## 目录结构

```text
Joy-In-Musical/
├── frontend/               # 前端工程
│   ├── src/
│   │   ├── components/     # 核心组件
│   │   └── ...
│   └── ...
├── backend/                # 后端工程
│   ├── routers/            # 路由模块
│   ├── models.py           # Pydantic 数据模型
│   ├── utils.py            # 工具函数
│   ├── main.py             # 启动入口
│   └── ...
└── README.md               # 项目说明书
```

## 快速启动

### 1. 环境准备

请确保您的电脑已安装：

* Node.js (v16 或更高版本)
* Python (v3.9 或更高版本)
* Git

确保您在高德开放平台申请好apikey，填入/backend/utils.py中

### 2. 启动后端服务

后端基于 FastAPI 构建，运行在 8000 端口。

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
# 建议先创建并激活虚拟环境
pip install -r requirements.txt

# 3. 启动服务
python main.py
```

### 3. 启动前端服务

前端基于 React + Vite 构建，运行在 5173 端口。

```bash
# 1. 打开一个新的终端窗口，进入前端目录
cd frontend

# 2. 安装依赖
pnpm install

# 3. 启动开发服务器
npm run dev
# 访问浏览器: http://localhost:5173
```

## 许可证

本项目采用 MIT License 开源。
