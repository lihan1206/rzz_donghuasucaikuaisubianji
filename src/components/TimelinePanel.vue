<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { editorState, selectElement } from '../store/editor';
import html2canvas from 'html2canvas';

const handlePlay = () => {
  if (editorState.currentTime >= editorState.maxTime) {
    editorState.currentTime = 0;
  }
  editorState.isPlaying = true;
};

const handleStop = () => {
  editorState.isPlaying = false;
};

const setSpeed = (speed: number) => {
  editorState.playbackSpeed = speed;
};

const isExporting = ref(false);

const handleExport = async () => {
  if (editorState.elements.length === 0) {
    alert('画布为空，无法导出');
    return;
  }
  
  isExporting.value = true;
  selectElement(null);
  editorState.currentTime = 0;
  editorState.isPlaying = true;
  
  const canvasElement = document.getElementById('export-canvas');
  if (!canvasElement) return;

  const fps = 30;
  const duration = editorState.maxTime;
  const totalFrames = fps * duration;
  
  const recordCanvas = document.createElement('canvas');
  recordCanvas.width = canvasElement.clientWidth;
  recordCanvas.height = canvasElement.clientHeight;
  const ctx = recordCanvas.getContext('2d');
  
  const stream = recordCanvas.captureStream(fps);
  const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  const chunks: Blob[] = [];
  
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) {
      chunks.push(e.data);
    }
  };
  
  mediaRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animation_export_${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    isExporting.value = false;
    handleStop();
    editorState.currentTime = 0;
    alert('导出成功！');
  };
  
  mediaRecorder.start();
  
  const interval = 1000 / fps;
  let currentFrame = 0;
  
  const renderFrame = async () => {
    if (currentFrame >= totalFrames) {
      mediaRecorder.stop();
      return;
    }
    
    // 等待Vue渲染当前帧的 DOM 变化
    await new Promise(resolve => requestAnimationFrame(resolve));

    const canvas = await html2canvas(canvasElement, {
      backgroundColor: '#ffffff',
      scale: 1,
      logging: false,
    });
    
    if (ctx) {
      ctx.drawImage(canvas, 0, 0);
    }
    
    currentFrame++;
    setTimeout(renderFrame, interval);
  };
  
  renderFrame();
};

// 拖拽游标
const timelineTrackRef = ref<HTMLElement | null>(null);
let isDraggingPlayhead = false;

const seekTo = (clientX: number) => {
  if (!timelineTrackRef.value) return;
  const rect = timelineTrackRef.value.getBoundingClientRect();
  const px = clientX - rect.left - 100; // 减去左侧名字区域的宽度
  const totalWidth = rect.width - 100;
  let ratio = px / totalWidth;
  if (ratio < 0) ratio = 0;
  if (ratio > 1) ratio = 1;
  editorState.currentTime = ratio * editorState.maxTime;
};

const onTrackMouseDown = (e: MouseEvent) => {
  isDraggingPlayhead = true;
  editorState.isPlaying = false; // 拖动时暂停
  seekTo(e.clientX);
  window.addEventListener('mousemove', onTrackMouseMove);
  window.addEventListener('mouseup', onTrackMouseUp);
};

const onTrackMouseMove = (e: MouseEvent) => {
  if (!isDraggingPlayhead) return;
  seekTo(e.clientX);
};

const onTrackMouseUp = () => {
  isDraggingPlayhead = false;
  window.removeEventListener('mousemove', onTrackMouseMove);
  window.removeEventListener('mouseup', onTrackMouseUp);
};

onMounted(() => {
  // 组件销毁前清理可能遗留的事件
});
onUnmounted(() => {
  window.removeEventListener('mousemove', onTrackMouseMove);
  window.removeEventListener('mouseup', onTrackMouseUp);
});
</script>

<template>
  <div class="timeline-panel">
    <div class="toolbar">
      <div class="controls">
        <button class="btn play-btn" v-if="!editorState.isPlaying" @click="handlePlay" :disabled="isExporting">
          ▶ 播放
        </button>
        <button class="btn stop-btn" v-else @click="handleStop" :disabled="isExporting">
          ⏸ 暂停
        </button>
        
        <div class="speed-control">
          <button :class="['speed-btn', { active: editorState.playbackSpeed === 0.5 }]" @click="setSpeed(0.5)">0.5x</button>
          <button :class="['speed-btn', { active: editorState.playbackSpeed === 1 }]" @click="setSpeed(1)">1.0x</button>
          <button :class="['speed-btn', { active: editorState.playbackSpeed === 2 }]" @click="setSpeed(2)">2.0x</button>
        </div>
      </div>
      
      <div class="time-display">
        {{ editorState.currentTime.toFixed(2) }} / {{ editorState.maxTime.toFixed(2) }}s
      </div>

      <div class="actions">
        <button class="btn export-btn" @click="handleExport" :disabled="isExporting">
          {{ isExporting ? '⏳ 正在导出...' : '🎬 导出视频' }}
        </button>
      </div>
    </div>
    
    <div class="timeline-container" ref="timelineTrackRef" @mousedown="onTrackMouseDown">
      <!-- 游标 Playhead -->
      <div class="playhead" :style="{ left: `calc(100px + ${(editorState.currentTime / editorState.maxTime) * 100}%)` }">
        <div class="playhead-line"></div>
      </div>

      <div class="time-ruler">
        <span class="ruler-mark" v-for="i in (editorState.maxTime + 1)" :key="i" :style="{ left: `${((i - 1) / editorState.maxTime) * 100}%` }">
          {{ (i - 1) }}s
        </span>
      </div>

      <div class="tracks-container">
        <div 
          class="track" 
          v-for="el in editorState.elements" 
          :key="el.id"
          :class="{ active: editorState.selectedElementId === el.id }"
          @click.stop="selectElement(el.id)"
        >
          <div class="track-name">{{ el.material.name }}</div>
          <div class="track-bar-container">
            <div 
              v-if="el.animation.type !== 'none'"
              class="track-bar anim-bar"
              :style="{ 
                left: `${(el.animation.delay / editorState.maxTime) * 100}%`,
                width: `${(el.animation.duration / editorState.maxTime) * 100}%` 
              }"
            >
              {{ el.animation.type }}
            </div>
            <div v-else class="track-bar static-bar">
              静态
            </div>
          </div>
        </div>
        
        <div v-if="editorState.elements.length === 0" class="empty-track-tip">
          时间轴为空
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.toolbar {
  height: 50px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  background-color: var(--bg-dark);
}

.controls, .actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.time-display {
  font-family: monospace;
  font-size: 16px;
  color: var(--primary-color);
  font-weight: bold;
}

.speed-control {
  display: flex;
  background: var(--bg-panel);
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.speed-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
}

.speed-btn:hover {
  background: rgba(255,255,255,0.05);
}

.speed-btn.active {
  background: var(--primary-color);
  color: white;
}

.btn {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.play-btn { background-color: #10b981; color: white; }
.stop-btn { background-color: #f59e0b; color: white; }
.export-btn { background-color: var(--primary-color); color: white; }

.timeline-container {
  flex: 1;
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--bg-panel);
  cursor: pointer;
}

.playhead {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  z-index: 100;
  pointer-events: none;
}

.playhead::before {
  content: '';
  position: absolute;
  top: 0;
  left: -5px;
  width: 11px;
  height: 15px;
  background-color: #ef4444;
  border-radius: 0 0 50% 50%;
}

.playhead-line {
  position: absolute;
  top: 15px;
  bottom: 0;
  width: 1px;
  background-color: #ef4444;
}

.time-ruler {
  position: sticky;
  top: 0;
  height: 25px;
  margin-left: 100px;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-panel);
  z-index: 10;
}

.ruler-mark {
  position: absolute;
  top: 5px;
  color: var(--text-muted);
  font-size: 10px;
  transform: translateX(-50%);
}

.ruler-mark::before {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  width: 1px;
  height: 5px;
  background-color: var(--border-color);
}

.tracks-container {
  padding-bottom: 20px;
}

.track {
  display: flex;
  align-items: center;
  height: 36px;
  border-bottom: 1px solid rgba(255,255,255,0.05);
  transition: background-color 0.2s;
}

.track:hover {
  background-color: rgba(255,255,255,0.02);
}

.track.active {
  background-color: rgba(79, 70, 229, 0.1);
  border-left: 3px solid var(--primary-color);
}

.track-name {
  width: 100px;
  padding: 0 10px;
  font-size: 12px;
  color: var(--text-main);
  border-right: 1px solid var(--border-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-bar-container {
  flex: 1;
  position: relative;
  height: 100%;
}

.track-bar {
  position: absolute;
  top: 8px;
  height: 20px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 11px;
  color: white;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.anim-bar {
  background: linear-gradient(90deg, var(--primary-color) 0%, #6366f1 100%);
}

.static-bar {
  background-color: var(--border-color);
  width: 100%;
  left: 0;
}

.empty-track-tip {
  text-align: center;
  padding: 30px;
  color: var(--text-muted);
  font-size: 13px;
}
</style>
