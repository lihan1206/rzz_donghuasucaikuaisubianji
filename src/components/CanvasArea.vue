<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue';
import { editorState, addElement, selectElement, updateElement, type CanvasElement, type EasingType } from '../store/editor';

const canvasRef = ref<HTMLElement | null>(null);

// 拖拽放入素材
const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  const data = e.dataTransfer?.getData('text/plain') || e.dataTransfer?.getData('application/json');
  if (data && canvasRef.value) {
    try {
      const material = JSON.parse(data);
      const rect = canvasRef.value.getBoundingClientRect();
      // 如果是背景图默认放0,0
      const w = material.category === 'background' ? 800 : 150;
      const h = material.category === 'background' ? 600 : 150;
      const x = material.category === 'background' ? 0 : e.clientX - rect.left - (w/2);
      const y = material.category === 'background' ? 0 : e.clientY - rect.top - (h/2);
      addElement(material, x, y);
    } catch (err) {
      console.error('Invalid drop data');
    }
  }
};

const handleDragOver = (e: DragEvent) => {
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy';
  }
};

const handleCanvasClick = (e: MouseEvent) => {
  if (e.target === canvasRef.value) {
    selectElement(null);
  }
};

// 拖拽移动
let isDragging = false;
let dragTargetId: string | null = null;
let startX = 0;
let startY = 0;
let initialX = 0;
let initialY = 0;

const startDragElement = (e: MouseEvent, id: string) => {
  if (editorState.isPlaying) return; // 播放时禁止拖拽
  e.stopPropagation();
  selectElement(id);
  const el = editorState.elements.find(el => el.id === id);
  if (el) {
    isDragging = true;
    dragTargetId = id;
    startX = e.clientX;
    startY = e.clientY;
    initialX = el.x;
    initialY = el.y;
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }
};

const onMouseMove = (e: MouseEvent) => {
  if (!isDragging || !dragTargetId) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  updateElement(dragTargetId, {
    x: initialX + dx,
    y: initialY + dy
  });
};

const onMouseUp = () => {
  isDragging = false;
  dragTargetId = null;
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
};

// 缓动函数计算
const applyEasing = (t: number, type: EasingType) => {
  switch (type) {
    case 'ease-in': return t * t;
    case 'ease-out': return t * (2 - t);
    case 'ease-in-out': return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    case 'linear':
    default:
      return t;
  }
};

// 基于时间计算元素状态 (无需CSS Transition，完全受控)
const getElementStyle = (el: CanvasElement) => {
  const isSelected = editorState.selectedElementId === el.id;
  
  let currentX = el.x;
  let currentY = el.y;
  let currentOpacity = el.opacity;
  let currentScale = el.scale;

  // 如果有动画且当前时间轴不在 0
  if (el.animation.type !== 'none' && editorState.currentTime >= el.animation.delay) {
    let t = editorState.currentTime - el.animation.delay;
    const dur = el.animation.duration;
    
    let progress = 0;
    if (el.animation.loop) {
      progress = (t % dur) / dur;
    } else {
      progress = Math.min(t / dur, 1);
    }

    const easedProgress = applyEasing(progress, el.animation.easing);

    if (el.animation.type === 'move') {
      const tx = el.animation.targetX ?? el.x + 100;
      const ty = el.animation.targetY ?? el.y;
      currentX = el.x + (tx - el.x) * easedProgress;
      currentY = el.y + (ty - el.y) * easedProgress;
    } else if (el.animation.type === 'fade') {
      const top = el.animation.targetOpacity ?? 0;
      currentOpacity = el.opacity + (top - el.opacity) * easedProgress;
    } else if (el.animation.type === 'scale') {
      const ts = el.animation.targetScale ?? 2;
      currentScale = el.scale + (ts - el.scale) * easedProgress;
    }
  }

  const transform = `translate(${currentX}px, ${currentY}px) rotate(${el.rotation}deg) scale(${currentScale})`;
  
  // 滤镜处理
  const filters = [];
  if (el.blur > 0) filters.push(`blur(${el.blur}px)`);
  if (el.hueRotate > 0) filters.push(`hue-rotate(${el.hueRotate}deg)`);
  if (el.dropShadow) filters.push(`drop-shadow(0 10px 15px rgba(0,0,0,0.5))`);
  
  return {
    position: 'absolute' as const,
    width: `${el.width}px`,
    height: `${el.height}px`,
    zIndex: el.zIndex,
    transform,
    opacity: currentOpacity,
    filter: filters.length > 0 ? filters.join(' ') : 'none',
    border: isSelected && !editorState.isPlaying ? '2px dashed var(--primary-color)' : '2px solid transparent',
    cursor: editorState.isPlaying ? 'default' : (el.material.category === 'background' ? 'default' : 'move')
  };
};

// 播放循环控制
let animFrameId: number;
let lastTime = 0;

const loop = (time: number) => {
  if (!editorState.isPlaying) return;
  if (lastTime === 0) lastTime = time;
  
  const delta = (time - lastTime) / 1000; // 秒
  lastTime = time;
  
  editorState.currentTime += delta * editorState.playbackSpeed;
  
  if (editorState.currentTime >= editorState.maxTime) {
    editorState.isPlaying = false;
    editorState.currentTime = 0; // 重置或保留在最后
  } else {
    animFrameId = requestAnimationFrame(loop);
  }
};

watch(() => editorState.isPlaying, (playing) => {
  if (playing) {
    lastTime = 0;
    animFrameId = requestAnimationFrame(loop);
    selectElement(null); // 播放时取消选中
  } else {
    cancelAnimationFrame(animFrameId);
  }
});

onUnmounted(() => {
  cancelAnimationFrame(animFrameId);
});

</script>

<template>
  <div 
    class="canvas-wrapper"
    ref="canvasRef"
    @drop="handleDrop"
    @dragover="handleDragOver"
    @click="handleCanvasClick"
    id="export-canvas"
  >
    <!-- 时间指示器(可选展示在画布角落) -->
    <div v-if="editorState.isPlaying" class="time-indicator">
      {{ editorState.currentTime.toFixed(2) }}s
    </div>

    <div 
      v-for="el in editorState.elements" 
      :key="el.id"
      class="canvas-element"
      :style="getElementStyle(el)"
      @mousedown="startDragElement($event, el.id)"
    >
      <img :src="el.material.url" draggable="false" />
    </div>
    
    <div v-if="editorState.elements.length === 0" class="empty-tip">
      <div class="tip-icon">✨</div>
      <p>拖拽左侧素材到此处开始创作</p>
    </div>
  </div>
</template>

<style scoped>
.canvas-wrapper {
  width: 800px;
  height: 600px;
  background-color: #ffffff;
  background-image: 
    linear-gradient(45deg, #eee 25%, transparent 25%, transparent 75%, #eee 75%, #eee 100%),
    linear-gradient(45deg, #eee 25%, transparent 25%, transparent 75%, #eee 75%, #eee 100%);
  background-size: 20px 20px;
  background-position: 0 0, 10px 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  position: relative;
  overflow: hidden;
  border-radius: 4px;
}

.canvas-element {
  user-select: none;
  display: flex;
  justify-content: center;
  align-items: center;
  /* 移除 CSS transition 以便通过 JS 完全控制每帧渲染 */
}

.canvas-element img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.empty-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #999;
  text-align: center;
  pointer-events: none;
}

.tip-icon {
  font-size: 32px;
  margin-bottom: 10px;
  opacity: 0.5;
}

.time-indicator {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
  z-index: 9999;
}
</style>
