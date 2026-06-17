<script setup lang="ts">
import { computed } from 'vue';
import { getSelectedElement, updateElement, removeElement } from '../store/editor';

const selectedEl = computed(() => getSelectedElement());

const handleUpdate = (key: string, value: any) => {
  if (selectedEl.value) {
    updateElement(selectedEl.value.id, { [key]: value });
  }
};

const handleAnimUpdate = (key: string, value: any) => {
  if (selectedEl.value) {
    updateElement(selectedEl.value.id, {
      animation: {
        ...selectedEl.value.animation,
        [key]: value
      }
    });
  }
};
</script>

<template>
  <div class="property-panel">
    <div class="panel-header">
      <h3>属性配置</h3>
    </div>
    
    <div v-if="selectedEl" class="prop-content">
      <!-- 基础与变换 -->
      <div class="prop-group">
        <h4>基础与变换</h4>
        <div class="prop-item">
          <label>X坐标</label>
          <input type="number" :value="selectedEl.x" @change="e => handleUpdate('x', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>Y坐标</label>
          <input type="number" :value="selectedEl.y" @change="e => handleUpdate('y', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>宽度</label>
          <input type="number" :value="selectedEl.width" @change="e => handleUpdate('width', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>高度</label>
          <input type="number" :value="selectedEl.height" @change="e => handleUpdate('height', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>旋转 (度)</label>
          <input type="number" :value="selectedEl.rotation || 0" @change="e => handleUpdate('rotation', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>层级 (Z)</label>
          <input type="number" :value="selectedEl.zIndex" @change="e => handleUpdate('zIndex', Number((e.target as HTMLInputElement).value))" />
        </div>
      </div>
      
      <!-- 滤镜特效 -->
      <div class="prop-group">
        <h4>滤镜特效</h4>
        <div class="prop-item">
          <label>模糊 (px)</label>
          <input type="number" min="0" :value="selectedEl.blur || 0" @change="e => handleUpdate('blur', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item">
          <label>色相旋转</label>
          <input type="number" :value="selectedEl.hueRotate || 0" @change="e => handleUpdate('hueRotate', Number((e.target as HTMLInputElement).value))" />
        </div>
        <div class="prop-item checkbox-item">
          <label>发光投影</label>
          <input type="checkbox" :checked="selectedEl.dropShadow" @change="e => handleUpdate('dropShadow', (e.target as HTMLInputElement).checked)" />
        </div>
      </div>
      
      <!-- 动画配置 -->
      <div class="prop-group">
        <h4>高级动画控制</h4>
        <div class="prop-item">
          <label>类型</label>
          <select :value="selectedEl.animation.type" @change="e => handleAnimUpdate('type', (e.target as HTMLSelectElement).value)">
            <option value="none">无动画</option>
            <option value="move">移动</option>
            <option value="fade">透明渐变</option>
            <option value="scale">尺寸缩放</option>
          </select>
        </div>
        
        <div v-if="selectedEl.animation.type !== 'none'">
          <div class="prop-item">
            <label>时长 (s)</label>
            <input type="number" step="0.1" min="0.1" :value="selectedEl.animation.duration" @change="e => handleAnimUpdate('duration', Number((e.target as HTMLInputElement).value))" />
          </div>
          <div class="prop-item">
            <label>延迟 (s)</label>
            <input type="number" step="0.1" min="0" :value="selectedEl.animation.delay || 0" @change="e => handleAnimUpdate('delay', Number((e.target as HTMLInputElement).value))" />
          </div>
          <div class="prop-item">
            <label>缓动</label>
            <select :value="selectedEl.animation.easing || 'linear'" @change="e => handleAnimUpdate('easing', (e.target as HTMLSelectElement).value)">
              <option value="linear">匀速 (Linear)</option>
              <option value="ease-in">渐快 (Ease In)</option>
              <option value="ease-out">渐慢 (Ease Out)</option>
              <option value="ease-in-out">平滑 (Ease In Out)</option>
            </select>
          </div>
          <div class="prop-item checkbox-item">
            <label>循环播放</label>
            <input type="checkbox" :checked="selectedEl.animation.loop" @change="e => handleAnimUpdate('loop', (e.target as HTMLInputElement).checked)" />
          </div>

          <!-- 动画参数 -->
          <div v-if="selectedEl.animation.type === 'move'" class="sub-props">
            <div class="prop-item">
              <label>目标 X</label>
              <input type="number" :value="selectedEl.animation.targetX || selectedEl.x + 100" @change="e => handleAnimUpdate('targetX', Number((e.target as HTMLInputElement).value))" />
            </div>
            <div class="prop-item">
              <label>目标 Y</label>
              <input type="number" :value="selectedEl.animation.targetY || selectedEl.y" @change="e => handleAnimUpdate('targetY', Number((e.target as HTMLInputElement).value))" />
            </div>
          </div>

          <div v-if="selectedEl.animation.type === 'fade'" class="sub-props">
            <div class="prop-item">
              <label>目标透明</label>
              <input type="number" step="0.1" min="0" max="1" :value="selectedEl.animation.targetOpacity || 0" @change="e => handleAnimUpdate('targetOpacity', Number((e.target as HTMLInputElement).value))" />
            </div>
          </div>

          <div v-if="selectedEl.animation.type === 'scale'" class="sub-props">
            <div class="prop-item">
              <label>目标缩放</label>
              <input type="number" step="0.1" :value="selectedEl.animation.targetScale || 2" @change="e => handleAnimUpdate('targetScale', Number((e.target as HTMLInputElement).value))" />
            </div>
          </div>
        </div>
      </div>

      <button class="delete-btn" @click="removeElement(selectedEl.id)">删除此元素</button>
    </div>
    
    <div v-else class="empty-tip">
      <p>请在画布中选中元素</p>
    </div>
  </div>
</template>

<style scoped>
.property-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  padding: 15px;
  border-bottom: 1px solid var(--border-color);
}

.panel-header h3 {
  font-size: 14px;
  color: var(--text-muted);
  font-weight: 600;
}

.prop-content {
  padding: 15px;
  flex: 1;
}

.prop-group {
  margin-bottom: 15px;
  background-color: rgba(0,0,0,0.2);
  padding: 12px;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.05);
}

.prop-group h4 {
  font-size: 12px;
  color: var(--primary-color);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.prop-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.prop-item label {
  width: 70px;
  font-size: 11px;
  color: var(--text-muted);
}

.prop-item input[type="number"], .prop-item select {
  flex: 1;
  background-color: var(--bg-dark);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 12px;
  outline: none;
}

.prop-item input:focus, .prop-item select:focus {
  border-color: var(--primary-color);
}

.checkbox-item {
  justify-content: flex-start;
}

.checkbox-item input {
  margin-left: 10px;
  cursor: pointer;
}

.sub-props {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--border-color);
}

.delete-btn {
  width: 100%;
  padding: 10px;
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
  transition: all 0.2s;
  font-weight: bold;
}

.delete-btn:hover {
  background-color: #ef4444;
  color: white;
}

.empty-tip {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.6;
}
</style>
