## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 组件层"] --> B["Zustand 状态管理"]
        B --> C["localStorage 持久化"]
        A --> D["CSS 动画样式"]
    end
```

纯前端单页应用，无后端依赖。状态通过 Zustand 管理，并持久化到 localStorage。

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **图标库**：lucide-react
- **数据持久化**：localStorage
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 主页 - 虚拟宠物主界面 |

## 4. 数据模型

### 4.1 宠物状态数据结构

```typescript
interface PetState {
  hunger: number;      // 饥饿度 0-100，越高越饱
  happiness: number;   // 快乐度 0-100，越高越开心
  lastUpdateTime: number;  // 上次更新时间戳
  petName: string;     // 宠物名字
}
```

### 4.2 状态衰减规则

- 饥饿度：每 30 秒降低 1 点
- 快乐度：每 20 秒降低 1 点
- 离线时间计算：打开页面时根据 lastUpdateTime 计算离线衰减

### 4.3 互动效果

- 喂食：饥饿度 +15，不超过 100
- 玩耍：快乐度 +20，不超过 100

## 5. 组件结构

```
src/
├── components/
│   ├── PetDisplay.tsx       # 宠物展示组件
│   ├── StatusBar.tsx        # 状态进度条组件
│   └── ActionButtons.tsx    # 互动按钮组件
├── store/
│   └── usePetStore.ts       # Zustand 状态管理
├── hooks/
│   └── usePetDecay.ts       # 状态衰减 hook
├── pages/
│   └── Home.tsx             # 主页
├── utils/
│   └── storage.ts           # 本地存储工具
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 核心逻辑

### 6.1 状态衰减

使用 setInterval 定时器，每秒检查是否需要衰减。使用时间戳计算精确的衰减量，支持离线时间补偿。

### 6.2 本地存储

状态变化时自动保存到 localStorage，页面加载时读取并计算离线衰减。

### 6.3 宠物表情

根据饥饿度和快乐度的组合，切换不同的宠物表情：
- 双高 → 开心 😊
- 饥饿低 → 饥饿 😋
- 快乐低 → 难过 😢
- 双低 → 虚弱 😫
