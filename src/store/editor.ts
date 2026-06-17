import { reactive } from 'vue';

export interface Material {
  id: string;
  name: string;
  url: string;
  category: 'object' | 'background' | 'effect' | string;
}

export type EasingType = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

export interface AnimationConfig {
  type: 'none' | 'move' | 'fade' | 'scale';
  duration: number; // in seconds
  delay: number; // in seconds
  easing: EasingType;
  loop: boolean;
  
  // move
  targetX?: number;
  targetY?: number;
  // fade
  targetOpacity?: number;
  // scale
  targetScale?: number;
}

export interface CanvasElement {
  id: string;
  material: Material;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  opacity: number;
  scale: number;
  rotation: number; // in degrees
  
  // CSS Filters
  blur: number; // px
  dropShadow: boolean;
  hueRotate: number; // deg

  animation: AnimationConfig;
}

interface EditorState {
  materials: Material[];
  elements: CanvasElement[];
  selectedElementId: string | null;
  isPlaying: boolean;
  currentTime: number; // 0 to maxTime seconds
  maxTime: number; // timeline max duration
  playbackSpeed: number; // 0.5, 1, 2
}

export const editorState = reactive<EditorState>({
  materials: [],
  elements: [],
  selectedElementId: null,
  isPlaying: false,
  currentTime: 0,
  maxTime: 10, // 提升为10秒
  playbackSpeed: 1,
});

// 操作方法
export const addElement = (material: Material, x: number, y: number) => {
  const newElement: CanvasElement = {
    id: `el_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    material,
    x,
    y,
    width: material.category === 'background' ? 800 : 150,
    height: material.category === 'background' ? 600 : 150,
    zIndex: editorState.elements.length,
    opacity: 1,
    scale: 1,
    rotation: 0,
    blur: 0,
    dropShadow: false,
    hueRotate: 0,
    animation: {
      type: 'none',
      duration: 2,
      delay: 0,
      easing: 'linear',
      loop: false
    },
  };
  
  if (material.category === 'background') {
    newElement.x = 0;
    newElement.y = 0;
    newElement.zIndex = -1; // 背景放底层
  }
  
  editorState.elements.push(newElement);
  editorState.selectedElementId = newElement.id;
};

export const updateElement = (id: string, updates: Partial<CanvasElement>) => {
  const el = editorState.elements.find(e => e.id === id);
  if (el) {
    Object.assign(el, updates);
  }
};

export const removeElement = (id: string) => {
  editorState.elements = editorState.elements.filter(e => e.id !== id);
  if (editorState.selectedElementId === id) {
    editorState.selectedElementId = null;
  }
};

export const selectElement = (id: string | null) => {
  editorState.selectedElementId = id;
};

export const getSelectedElement = () => {
  return editorState.elements.find(e => e.id === editorState.selectedElementId) || null;
};

// 预加载真实数据到场景中，展示逻辑完整性
export const initDefaultScene = (materials: Material[]) => {
  if (editorState.elements.length > 0 || materials.length < 5) return;
  
  // 1. 添加背景 (假设第一个背景)
  const bg = materials.find(m => m.category === 'background');
  if (bg) {
    addElement(bg, 0, 0);
  }
  
  // 2. 添加猫咪
  const cat = materials.find(m => m.name.includes('猫咪'));
  if (cat) {
    addElement(cat, 100, 400);
    const catEl = editorState.elements[editorState.elements.length - 1];
    catEl.animation = {
      type: 'move',
      duration: 3,
      delay: 0,
      easing: 'ease-in-out',
      loop: false,
      targetX: 500,
      targetY: 400
    };
  }

  // 3. 添加小鸟
  const bird = materials.find(m => m.name.includes('鸟'));
  if (bird) {
    addElement(bird, 600, 100);
    const birdEl = editorState.elements[editorState.elements.length - 1];
    birdEl.animation = {
      type: 'move',
      duration: 4,
      delay: 1,
      easing: 'linear',
      loop: true,
      targetX: 100,
      targetY: 150
    };
  }
  
  // 4. 添加特效
  const boom = materials.find(m => m.name.includes('爆炸'));
  if (boom) {
    addElement(boom, 450, 350);
    const boomEl = editorState.elements[editorState.elements.length - 1];
    boomEl.opacity = 0; // 初始不可见
    boomEl.animation = {
      type: 'fade',
      duration: 0.5,
      delay: 2.8, // 猫咪到达时爆炸
      easing: 'ease-out',
      loop: false,
      targetOpacity: 1
    };
  }
};
