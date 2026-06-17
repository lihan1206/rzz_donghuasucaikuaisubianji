<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { editorState, initDefaultScene } from '../store/editor';
import { verificationMaterials } from '../../test/test_data';

onMounted(() => {
  if (editorState.materials.length === 0) {
    editorState.materials = [...verificationMaterials];
    initDefaultScene(editorState.materials);
  }
});

const searchQuery = ref('');
const activeCategory = ref('all');

const categories = [
  { id: 'all', label: '全部' },
  { id: 'object', label: '物体角色' },
  { id: 'background', label: '背景' },
  { id: 'effect', label: '特效' },
  { id: 'ui', label: '界面元素' }
];

const filteredMaterials = computed(() => {
  return editorState.materials.filter(mat => {
    const matchCat = activeCategory.value === 'all' || mat.category === activeCategory.value;
    const matchQuery = mat.name.toLowerCase().includes(searchQuery.value.toLowerCase());
    return matchCat && matchQuery;
  });
});

const handleDragStart = (e: DragEvent, material: any) => {
  if (e.dataTransfer) {
    e.dataTransfer.setData('text/plain', JSON.stringify(material));
    e.dataTransfer.effectAllowed = 'copy';
  }
};
</script>

<template>
  <div class="material-panel">
    <div class="panel-header">
      <h3>素材库</h3>
    </div>
    
    <div class="panel-tools">
      <input 
        v-model="searchQuery" 
        type="text" 
        class="search-input" 
        placeholder="搜索素材..." 
      />
      <div class="category-tabs">
        <button 
          v-for="cat in categories" 
          :key="cat.id"
          :class="['cat-btn', { active: activeCategory === cat.id }]"
          @click="activeCategory = cat.id"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <div class="material-grid">
      <div 
        v-for="mat in filteredMaterials" 
        :key="mat.id" 
        class="material-item"
        draggable="true"
        @dragstart="handleDragStart($event, mat)"
      >
        <img :src="mat.url" :alt="mat.name" draggable="false" />
        <span class="material-name">{{ mat.name }}</span>
      </div>
      <div v-if="filteredMaterials.length === 0" class="empty-msg">
        没有找到匹配的素材
      </div>
    </div>
  </div>
</template>

<style scoped>
.material-panel {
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

.panel-tools {
  padding: 10px 15px;
  border-bottom: 1px solid var(--border-color);
}

.search-input {
  width: 100%;
  padding: 8px;
  background-color: var(--bg-dark);
  border: 1px solid var(--border-color);
  color: white;
  border-radius: 4px;
  margin-bottom: 10px;
  outline: none;
}

.search-input:focus {
  border-color: var(--primary-color);
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.cat-btn {
  background: var(--bg-dark);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-btn.active, .cat-btn:hover {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  padding: 15px;
  overflow-y: auto;
  flex: 1;
}

.material-item {
  background-color: var(--bg-dark);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: grab;
  transition: transform 0.2s, border-color 0.2s;
}

.material-item:hover {
  transform: translateY(-2px) scale(1.05);
  border-color: var(--primary-color);
}

.material-item:active {
  cursor: grabbing;
}

.material-item img {
  width: 60px;
  height: 60px;
  object-fit: contain;
  margin-bottom: 8px;
  pointer-events: none;
}

.material-name {
  font-size: 12px;
  color: var(--text-main);
  text-align: center;
  pointer-events: none;
}

.empty-msg {
  grid-column: span 2;
  text-align: center;
  color: var(--text-muted);
  font-size: 12px;
  padding: 20px 0;
}
</style>
