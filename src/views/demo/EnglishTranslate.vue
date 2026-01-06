<template>
    <div class="english-translate">
        <div class="page-header">
            <h1>英语翻译学习</h1>
        </div>

        <div class="main-content">
            <!-- 标签页导航 -->
            <div class="tab-navigation">
                <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id" :class="['tab-button', { active: activeTab === tab.id }]">
                    {{ tab.name }}
                </button>
            </div>

            <!-- 标签页内容 -->
            <div class="tab-content">
                <!-- 句子管理 -->
                <div v-show="activeTab === 'sentences'" class="tab-panel two-pane">
                    <div class="pane left">
                        <SentenceInput :editing-sentence="editingSentence" @saved="handleSentenceSaved" @cancelled="handleEditCancelled" />
                    </div>
                    <div class="pane right">
                        <SentenceList ref="sentenceListRef" @edit="handleEditSentence" />
                    </div>
                </div>

                <!-- 分类管理 -->
                <div v-show="activeTab === 'categories'" class="tab-panel">
                    <CategoryManager ref="categoryManagerRef" />
                </div>

                <!-- 翻译练习 -->
                <div v-show="activeTab === 'practice'" class="tab-panel">
                    <PracticeMode />
                </div>

                <!-- 数据管理 -->
                <div v-show="activeTab === 'data'" class="tab-panel">
                    <div class="data-management">
                        <h3>数据管理</h3>
                        <div class="data-actions">
                            <button @click="exportData" class="btn-export">导出数据</button>
                            <button @click="importData" class="btn-import">导入数据</button>
                            <button @click="clearAllData" class="btn-clear">清空数据</button>
                        </div>
                        <div class="data-stats">
                            <div class="stat-item">
                                <span class="stat-label">总句子数：</span>
                                <span class="stat-value">{{ totalSentences }}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">分类数：</span>
                                <span class="stat-value">{{ totalCategories }}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">练习次数：</span>
                                <span class="stat-value">{{ totalPracticeSessions }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 文件输入（隐藏） -->
        <input ref="fileInputRef" type="file" accept=".json" @change="handleFileImport" style="display: none" />
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import SentenceInput from '../../components/SentenceInput.vue';
import SentenceList from '../../components/SentenceList.vue';
import CategoryManager from '../../components/CategoryManager.vue';
import PracticeMode from '../../components/PracticeMode.vue';
import { translationService } from '../../services/translationService';
import type { TranslationSentence } from '../../types/translation';

// 标签页配置
const tabs = [
    { id: 'sentences', name: '句子管理' },
    { id: 'categories', name: '分类管理' },
    { id: 'practice', name: '翻译练习' },
    { id: 'data', name: '数据管理' }
];

const activeTab = ref('sentences');
const editingSentence = ref<TranslationSentence | null>(null);
const sentenceListRef = ref();
const categoryManagerRef = ref();
const fileInputRef = ref<HTMLInputElement>();

// 统计数据
const totalSentences = computed(() => translationService.getSentences().length);
const totalCategories = computed(() => translationService.getCategories().length);
const totalPracticeSessions = computed(() => translationService.getPracticeSessionsCount());

// 处理句子保存
const handleSentenceSaved = () => {
    editingSentence.value = null;
    if (sentenceListRef.value) {
        sentenceListRef.value.refresh();
    }
    if (categoryManagerRef.value) {
        categoryManagerRef.value.refresh();
    }
};

// 处理编辑取消
const handleEditCancelled = () => {
    editingSentence.value = null;
};

// 处理编辑句子
const handleEditSentence = (sentence: TranslationSentence) => {
    editingSentence.value = sentence;
    activeTab.value = 'sentences';
};

// 导出数据
const exportData = () => {
    const data = translationService.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-translation-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// 导入数据
const importData = () => {
    if (fileInputRef.value) {
        fileInputRef.value.click();
    }
};

// 处理文件导入
const handleFileImport = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target?.result as string;
        const success = translationService.importData(content);

        if (success) {
            alert('数据导入成功！');
            // 刷新所有组件
            if (sentenceListRef.value) {
                sentenceListRef.value.refresh();
            }
            if (categoryManagerRef.value) {
                categoryManagerRef.value.refresh();
            }
        } else {
            alert('数据导入失败，请检查文件格式');
        }
    };

    reader.readAsText(file);
    target.value = ''; // 清空文件输入
};

// 清空所有数据
const clearAllData = () => {
    if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
        translationService.clearAllData();
        alert('数据已清空');
        // 刷新所有组件
        if (sentenceListRef.value) {
            sentenceListRef.value.refresh();
        }
        if (categoryManagerRef.value) {
            categoryManagerRef.value.refresh();
        }
    }
};

onMounted(() => {
    // 初始化数据
    translationService.getCategories();
});
</script>

<style scoped>
.english-translate {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 12px;
    height: 92vh;
    overflow: hidden;
    position: relative;
    z-index: 1000;
}

.page-header {
    text-align: center;
    color: white;
    margin-bottom: 14px;
}

.page-header h1 {
    font-size: 1.6rem;
    margin: 0;
    font-weight: 500;
}

.page-header p {
    font-size: 1.1rem;
    margin: 0;
    opacity: 0.9;
}

.main-content {
    max-width: 1200px;
    margin: 0 auto;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    height: calc(100% - 44px);
    overflow: scroll;
}

.tab-navigation {
    display: flex;
    gap: 6px;
    background: #f8f9fa;
    border-bottom: 1px solid #e0e0e0;
    padding: 6px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    position: sticky;
    top: 0;
    z-index: 5;
}

.tab-button {
    flex: 0 0 140px; /* 固定统一宽度，超出可横向滚动 */
    text-align: center;
    padding: 10px 12px;
    border: none;
    background: white;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #666;
    transition: all 0.2s;
    border-bottom: 3px solid transparent;
    border-radius: 6px;
    position: relative;
}

.tab-button:hover {
    background: #eef2f7;
    color: #333;
}

.tab-button.active {
    color: #4caf50;
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.tab-button.active::after {
    content: '';
    position: absolute;
    top: -6px;
    left: 10px;
    right: 10px;
    height: 3px;
    background: #4caf50;
    border-radius: 2px;
}

@media (max-width: 480px) {
    .tab-button {
        flex-basis: 120px;
    }
}

.tab-content {
    min-height: 420px;
}

.tab-panel {
    padding: 14px;
}

.two-pane {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 12px;
}

.two-pane .pane.left,
.two-pane .pane.right {
    min-width: 0;
}

@media (max-width: 1200px) {
    .two-pane {
        grid-template-columns: 1fr 1fr;
    }
}

@media (max-width: 900px) {
    .two-pane {
        grid-template-columns: 1fr;
    }
}

.data-management {
    max-width: 600px;
    margin: 0 auto;
}

.data-management h3 {
    text-align: center;
    color: #333;
    margin-bottom: 16px;
    font-size: 18px;
}

.data-actions {
    display: flex;
    gap: 10px;
    justify-content: center;
    margin-bottom: 16px;
    flex-wrap: wrap;
}

.btn-export,
.btn-import,
.btn-clear {
    padding: 8px 14px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
}

.btn-export {
    background: #4caf50;
    color: white;
}

.btn-export:hover {
    background: #45a049;
}

.btn-import {
    background: #2196f3;
    color: white;
}

.btn-import:hover {
    background: #1976d2;
}

.btn-clear {
    background: #f44336;
    color: white;
}

.btn-clear:hover {
    background: #d32f2f;
}

.data-stats {
    display: flex;
    justify-content: space-around;
    background: #f8f9fa;
    border-radius: 8px;
    padding: 12px;
    flex-wrap: wrap;
    gap: 12px;
}

.stat-item {
    text-align: center;
    min-width: 120px;
}

.stat-label {
    display: block;
    color: #666;
    font-size: 12px;
    margin-bottom: 4px;
}

.stat-value {
    display: block;
    color: #4caf50;
    font-size: 18px;
    font-weight: 600;
}

@media (max-width: 768px) {
    .english-translate {
        padding: 10px;
    }

    .page-header h1 {
        font-size: 2rem;
    }

    .page-header p {
        font-size: 1rem;
    }

    .tab-button {
        padding: 12px 16px;
        font-size: 14px;
    }

    .tab-panel {
        padding: 15px;
    }

    .data-actions {
        flex-direction: column;
        align-items: center;
    }

    .data-stats {
        flex-direction: column;
        gap: 16px;
    }
}
</style>
