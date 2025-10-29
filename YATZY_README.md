# Yatzy Online Multiplayer Game

## 功能概述

完整的 Yatzy（Yahtzee）在线对战游戏，支持双人实时对战。

## 访问地址

- **游戏大厅**: `http://localhost:3000/game`
- **游戏房间**: `http://localhost:3000/game/room/:roomId`

## 游戏规则

### 基本玩法
- 5个骰子，每回合最多投掷3次
- 每次投掷后可选择保留某些骰子
- 完成投掷后选择一个计分类别
- 每个类别只能使用一次
- 填满所有13个类别后游戏结束

### 计分类别

#### 上半部分（数字）
- **1点 (Ones)**: 所有1的总和
- **2点 (Twos)**: 所有2的总和
- **3点 (Threes)**: 所有3的总和
- **4点 (Fours)**: 所有4的总和
- **5点 (Fives)**: 所有5的总和
- **6点 (Sixes)**: 所有6的总和
- **奖励**: 上半部分≥63分可获得35分奖励

#### 下半部分（组合）
- **三条 (Three of a Kind)**: 至少3个相同，计所有骰子总和
- **四条 (Four of a Kind)**: 至少4个相同，计所有骰子总和
- **葫芦 (Full House)**: 3个+2个相同，得25分
- **小顺子 (Small Straight)**: 4个连续（如1-2-3-4），得30分
- **大顺子 (Large Straight)**: 5个连续（如1-2-3-4-5），得40分
- **Yatzy**: 5个相同，得50分
- **机会 (Chance)**: 任意组合，计所有骰子总和

### 获胜条件
游戏结束时总分最高的玩家获胜

## 技术实现

### 后端架构

#### 核心模块
- **game/gameLogic.js**: Yatzy游戏规则和计分逻辑
  - `YatzyGame` 类实现完整游戏规则
  - 13个计分类别的计算方法
  - 回合管理和游戏状态追踪
  
- **game/gameManager.js**: 房间和玩家管理
  - 房间创建和加入
  - 玩家在线状态管理
  - 游戏状态序列化
  - 断线重连支持

- **game/socketHandler.js**: Socket.io事件处理
  - 实时通信事件监听
  - 错误处理和日志记录

- **routes/game.js**: 游戏HTTP路由
  - GET `/game` - 游戏大厅
  - GET `/game/room/:roomId` - 游戏房间

#### Socket.io集成
在 `bin/www` 中集成Socket.io服务器：
```javascript
var io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

var gameManager = setupSocketHandlers(io);
app.locals.io = io;
app.locals.gameManager = gameManager;
```

### Socket事件

#### 客户端 → 服务器
- `createRoom` - 创建游戏房间
- `joinRoom` - 加入游戏房间（包含断线重连）
- `startGame` - 开始游戏（仅房主）
- `rollDice` - 投掷骰子
- `selectDice` - 选择保留的骰子
- `scoreChoice` - 选择计分类别
- `leaveRoom` - 离开房间

#### 服务器 → 客户端
- `lobby:update` - 大厅统计信息更新
- `room:update` - 房间信息更新（玩家加入/离开）
- `game:state` - 游戏状态更新
- `game:ended` - 游戏结束通知

### 前端架构

#### 页面组件
- **game-lobby.ejs**: 游戏大厅
  - 创建/加入房间表单
  - 在线统计显示
  - 游戏规则说明

- **game-room.ejs**: 游戏房间（三个屏幕）
  - 等待屏幕：显示房间码、玩家列表
  - 游戏屏幕：骰子、计分表、玩家状态
  - 结果屏幕：最终得分和胜负

#### 客户端脚本
- **game-lobby.js**: 大厅交互逻辑
  - 房间创建和加入
  - 玩家昵称持久化（localStorage）
  
- **game-room.js**: 游戏交互逻辑
  - 骰子投掷和选择
  - 计分类别选择
  - 实时状态同步
  - 断线重连处理
  - 会话管理（localStorage）

#### 样式设计
- **game.css**: 完整游戏界面样式
  - 渐变背景
  - 卡片式布局
  - 响应式设计（移动端适配）
  - 骰子动画效果
  - 高亮可选计分类别

## 特色功能

### 1. 玩家会话管理
- 使用localStorage存储玩家ID和房间信息
- 刷新页面自动重连
- 断线后可无缝恢复游戏

### 2. 实时同步
- 所有游戏操作实时同步到对手
- 骰子投掷、选择、计分立即可见
- 延迟小于1秒

### 3. 用户友好
- 中文界面和提示
- 清晰的回合指示器
- 可点击的骰子保留按钮
- 高亮显示可选计分类别
- 复制房间码功能

### 4. 防作弊
- 所有游戏逻辑在服务端执行
- 客户端只负责显示和交互
- 骰子随机数由服务器生成
- 计分验证在服务端完成

### 5. 断线处理
- 玩家离线状态标记
- 游戏中玩家离开视为认输
- 等待室玩家离开更换房主

## 使用流程

### 创建游戏
1. 访问 `/game` 进入大厅
2. 输入昵称
3. 点击"创建新游戏"
4. 分享房间码给好友

### 加入游戏
1. 访问 `/game` 进入大厅
2. 输入昵称
3. 输入房间码
4. 点击"加入游戏"

### 游戏流程
1. 等待第二名玩家加入
2. 房主点击"开始游戏"
3. 轮流投掷骰子（最多3次）
4. 选择计分类别
5. 对手回合
6. 重复直到所有类别填满
7. 显示最终得分和胜负

## 依赖项

```json
{
  "socket.io": "^4.7.2"
}
```

## 启动方式

```bash
npm install
npm start
```

访问 `http://localhost:3000/game` 开始游戏。

## 文件结构

```
project/
├── bin/
│   └── www                      # 服务器入口（集成Socket.io）
├── game/
│   ├── gameLogic.js            # 游戏规则和计分
│   ├── gameManager.js          # 房间和玩家管理
│   └── socketHandler.js        # Socket.io事件处理
├── routes/
│   ├── index.js                # 原有路由
│   └── game.js                 # 游戏路由
├── views/
│   ├── game-lobby.ejs          # 游戏大厅页面
│   └── game-room.ejs           # 游戏房间页面
├── public/
│   ├── javascripts/
│   │   ├── game-lobby.js       # 大厅客户端逻辑
│   │   └── game-room.js        # 房间客户端逻辑
│   └── stylesheets/
│       └── game.css            # 游戏样式
└── app.js                      # 应用配置
```

## 已知限制

- 内存存储（服务器重启后房间清空）
- 仅支持2人对战
- 无聊天功能
- 无游戏历史记录
- 无排行榜

## 未来改进

- 数据库持久化
- 支持观战模式
- 游戏历史和统计
- 好友系统
- 排行榜
- 移动端原生应用
- 更多游戏模式（快速模式、挑战模式等）
