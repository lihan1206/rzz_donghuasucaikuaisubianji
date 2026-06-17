<script setup lang="ts">
import { ref } from 'vue';
import MaterialPanel from './components/MaterialPanel.vue';
import CanvasArea from './components/CanvasArea.vue';
import TimelinePanel from './components/TimelinePanel.vue';
import PropertyPanel from './components/PropertyPanel.vue';

// 简单的入口状态管理
const isEntered = ref(false);

const enterApp = () => {
  isEntered.value = true;
};
</script>

<template>
  <div v-if="!isEntered" class="enter-screen">
    <div class="enter-card">
      <h1>动画素材快速编辑与实时预览平台</h1>
      <p>面向创作者的轻量级动画编辑工具</p>
      <button class="enter-btn" @click="enterApp">进入工作区</button>
    </div>
  </div>
  
  <div v-else class="app-container">
    <header class="app-header">
      <h2>动画素材快速编辑与实时预览平台</h2>
      <div class="header-actions">
        <!-- 未来可扩展头部操作按钮 -->
      </div>
    </header>
    
    <div class="main-workspace">
      <!-- 左侧素材库 -->
      <aside class="panel-left">
        <MaterialPanel />
      </aside>
      
      <!-- 中间核心画布 -->
      <main class="panel-center">
        <CanvasArea />
      </main>
      
      <!-- 右侧属性面板 -->
      <aside class="panel-right">
        <PropertyPanel />
      </aside>
    </div>
    
    <!-- 底部时间轴 -->
    <footer class="panel-bottom">
      <TimelinePanel />
    </footer>
  </div>
</template>

<style>
/* 基础样式复位与全局变量 */
:root {
  --primary-color: #4f46e5;
  --primary-hover: #4338ca;
  --bg-dark: #1e1e24;
  --bg-panel: #2b2b36;
  --bg-canvas: #3a3a48;
  --text-main: #f3f4f6;
  --text-muted: #9ca3af;
  --border-color: #4b5563;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: var(--bg-dark);
  color: var(--text-main);
  overflow: hidden;
  user-select: none;
}

/* 入口界面 */
.enter-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #1e1e24 0%, #2a2a35 100%);
}

.enter-card {
  text-align: center;
  background: var(--bg-panel);
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.5);
  border: 1px solid var(--border-color);
}

.enter-card h1 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #fff;
}

.enter-card p {
  color: var(--text-muted);
  margin-bottom: 30px;
}

.enter-btn {
  background-color: var(--primary-color);
  color: white;
  border: none;
  padding: 12px 24px;
  font-size: 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.enter-btn:hover {
  background-color: var(--primary-hover);
}

/* 主应用布局 */
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
}

.app-header {
  height: 50px;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  padding: 0 20px;
  justify-content: space-between;
}

.app-header h2 {
  font-size: 16px;
  font-weight: 600;
}

.main-workspace {
  display: flex;
  flex: 1;
  height: calc(100vh - 50px - 200px); /* 减去头部和底部高度 */
}

.panel-left {
  width: 250px;
  background-color: var(--bg-panel);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.panel-center {
  flex: 1;
  background-color: var(--bg-canvas);
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.panel-right {
  width: 300px;
  background-color: var(--bg-panel);
  border-left: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.panel-bottom {
  height: 200px;
  background-color: var(--bg-panel);
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: var(--bg-dark); 
}
::-webkit-scrollbar-thumb {
  background: var(--border-color); 
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted); 
}
</style>
