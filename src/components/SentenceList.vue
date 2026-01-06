<template>
    <div class="sentence-list">
        <div class="list-header">
            <h3>学习句子列表</h3>
            <div class="list-controls">
                <n-select v-model:value="selectedCategories" class="multi-select" multiple :options="categoryOptions" placeholder="选择分类" />
                <span v-if="selectedCategories.length" class="selected-chip">已选 {{ selectedCategories.length }}</span>
                <n-button v-if="selectedCategories.length || searchKeyword" tertiary size="small" class="btn-clear" @click="clearFilters">清空筛选</n-button>
                <n-input v-model:value="searchKeyword" @input="filterSentences" type="text" placeholder="搜索句子..." class="search-input" clearable />
            </div>
        </div>

        <div class="sentence-count">共 {{ filteredSentences.length }} 个句子</div>

        <div class="sentences-container">
            <n-card v-for="sentence in filteredSentences" :key="sentence.id" class="sentence-item" :segmented="{ content: true, footer: 'soft' }" size="small">
                <div class="sentence-content">
                    <div class="sentence-text">
                        <div class="chinese-text">{{ sentence.chinese }}</div>
                        <div class="english-text">{{ sentence.english }}</div>
                        <div v-if="sentence.note" class="note-text"><strong>笔记：</strong>{{ sentence.note }}</div>
                    </div>
                    <div class="sentence-meta">
                        <span v-for="cid in (sentence as any).categories || []" :key="cid" class="category-tag" :style="{ backgroundColor: getCategoryColor(cid) }">
                            {{ getCategoryName(cid) }}
                        </span>
                        <span class="date-text">
                            {{ formatDate(sentence.createdAt) }}
                        </span>
                    </div>
                </div>
                <template #footer>
                    <div class="sentence-actions">
                        <n-button size="small" @click="editSentence(sentence)">编辑</n-button>
                        <n-button size="small" type="error" @click="deleteSentence(sentence.id)">删除</n-button>
                    </div>
                </template>
            </n-card>

            <div v-if="filteredSentences.length === 0" class="empty-state">
                <p>暂无句子数据</p>
                <p v-if="searchKeyword || (selectedCategories && selectedCategories.length)">尝试调整筛选条件</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { NSelect, NButton, NInput, NCard } from 'naive-ui';
import { translationService } from '../services/translationService';
import type { TranslationSentence, Category } from '../types/translation';

interface Emits {
    (e: 'edit', sentence: TranslationSentence): void;
}

const emit = defineEmits<Emits>();

const sentences = ref<TranslationSentence[]>([]);
const categories = ref<Category[]>([]);
const selectedCategories = ref<string[]>([]);
const searchKeyword = ref('');
const categoryOptions = computed(() => categories.value.map((c) => ({ label: c.name, value: c.id })));

const filteredSentences = computed(() => {
    let filtered = sentences.value;

    // 按分类筛选（OR）
    if (selectedCategories.value.length) {
        filtered = filtered.filter((s: any) => Array.isArray(s.categories) && s.categories.some((cid: string) => selectedCategories.value.includes(cid)));
    }

    // 按关键词搜索
    if (searchKeyword.value.trim()) {
        const keyword = searchKeyword.value.toLowerCase();
        filtered = filtered.filter((s) => s.chinese.toLowerCase().includes(keyword) || s.english.toLowerCase().includes(keyword) || s.note.toLowerCase().includes(keyword));
    }

    return filtered;
});

// 加载数据
const loadData = () => {
    sentences.value = translationService.getSentences();
    categories.value = translationService.getCategories();
};

// 筛选句子
const filterSentences = () => {
    // 计算属性会自动更新
};

const clearFilters = () => {
    selectedCategories.value = [];
    searchKeyword.value = '';
};

// 获取分类名称
const getCategoryName = (categoryId: string): string => {
    const category = categories.value.find((c) => c.id === categoryId);
    return category ? category.name : '未知分类';
};

// 获取分类颜色
const getCategoryColor = (categoryId: string): string => {
    const category = categories.value.find((c) => c.id === categoryId);
    return category ? category.color || '#607D8B' : '#607D8B';
};

// 格式化日期
const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// 编辑句子
const editSentence = (sentence: TranslationSentence) => {
    emit('edit', sentence);
};

// 删除句子
const deleteSentence = (id: string) => {
    if (confirm('确定要删除这个句子吗？')) {
        const success = translationService.deleteSentence(id);
        if (success) {
            loadData();
        } else {
            alert('删除失败');
        }
    }
};

// 暴露刷新方法
const refresh = () => {
    loadData();
};

defineExpose({ refresh });

onMounted(() => {
    loadData();
});
</script>

<style scoped>
.sentence-list {
    background: white;
    max-height: 71vh;
    overflow: auto;
    border-radius: 8px;
    padding: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 12px;
    position: sticky; /* 固定筛选区域 */
    top: 0;
    z-index: 5;
    background: #fff;
    padding-top: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;
}

.list-header h3 {
    margin: 0;
    color: #333;
    font-size: 18px;
}

.list-controls {
    display: flex;
    gap: 8px;
    align-items: center;
}

.list-controls select {
    padding: 6px 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
}

.multi-select {
    min-width: 220px;
}

.search-input {
    padding: 6px 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    min-width: 200px;
}

.selected-chip {
    background: #eef6ff;
    color: #2563eb;
    border: 1px solid #dbeafe;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
}

.btn-clear {
    padding: 6px 10px;
    border: 1px solid #e5e7eb;
    background: #f9fafb;
    border-radius: 4px;
    font-size: 12px;
    color: #6b7280;
    cursor: pointer;
}
.sentence-count {
    color: #666;
    font-size: 14px;
    margin-bottom: 16px;
}

.sentences-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: center; /* 让卡片居中 */
}

.sentence-item {
    border: 1px solid #ececec;
    border-radius: 6px;
    padding: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    transition: box-shadow 0.2s;
    width: 100%;
    max-width: 920px; /* 卡片最大宽度，并在容器中居中 */
}

.sentence-item:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.sentence-content {
    flex: 1;
}

.sentence-text {
    margin-bottom: 12px;
}

.chinese-text {
    font-size: 16px;
    color: #333;
    margin-bottom: 8px;
    line-height: 1.5;
}

.english-text {
    font-size: 15px;
    color: #555;
    margin-bottom: 8px;
    line-height: 1.5;
    font-style: italic;
}

.note-text {
    font-size: 14px;
    color: #666;
    background: #f8f9fa;
    padding: 8px;
    border-radius: 4px;
    line-height: 1.4;
}

.sentence-meta {
    display: flex;
    gap: 12px;
    align-items: center;
}

.category-tag {
    padding: 4px 8px;
    border-radius: 12px;
    color: white;
    font-size: 12px;
    font-weight: 500;
}

.date-text {
    font-size: 12px;
    color: #999;
}

.sentence-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
}

.btn-edit,
.btn-delete {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-edit {
    background: #2196f3;
    color: white;
}

.btn-edit:hover {
    background: #1976d2;
}

.btn-delete {
    background: #f44336;
    color: white;
}

.btn-delete:hover {
    background: #d32f2f;
}

.empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #666;
}

.empty-state p {
    margin: 8px 0;
}

@media (max-width: 768px) {
    .list-header {
        flex-direction: column;
        align-items: stretch;
    }

    .list-controls {
        flex-direction: column;
        gap: 8px;
    }

    .search-input {
        min-width: auto;
    }

    .sentence-item {
        flex-direction: column;
        gap: 12px;
    }

    .sentence-actions {
        align-self: flex-end;
    }
}
</style>
