<template>
    <div class="category-manager">
        <div class="manager-header">
            <h3>分类管理</h3>
            <button @click="showAddForm = !showAddForm" class="btn-add">
                {{ showAddForm ? '取消' : '添加分类' }}
            </button>
        </div>

        <!-- 添加分类表单 -->
        <div v-if="showAddForm" class="add-category-form">
            <form @submit.prevent="handleAddCategory">
                <div class="form-row">
                    <div class="form-group">
                        <label for="categoryName">分类名称：</label>
                        <input id="categoryName" v-model="newCategory.name" type="text" placeholder="请输入分类名称" required />
                    </div>
                    <div class="form-group">
                        <label for="categoryColor">颜色：</label>
                        <input id="categoryColor" v-model="newCategory.color" type="color" class="color-input" />
                    </div>
                </div>
                <div class="form-group">
                    <label for="categoryDescription">描述：</label>
                    <textarea id="categoryDescription" v-model="newCategory.description" placeholder="请输入分类描述（可选）" rows="2"></textarea>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">添加分类</button>
                    <button type="button" @click="resetAddForm" class="btn-secondary">重置</button>
                </div>
            </form>
        </div>

        <!-- 分类列表 -->
        <div class="categories-list">
            <div v-for="category in categories" :key="category.id" class="category-item">
                <div class="category-info">
                    <div class="category-header">
                        <div class="category-color" :style="{ backgroundColor: category.color }"></div>
                        <div class="category-details">
                            <h4>{{ category.name }}</h4>
                            <p v-if="category.description">{{ category.description }}</p>
                            <span class="sentence-count"> {{ getSentenceCount(category.id) }} 个句子 </span>
                        </div>
                    </div>
                </div>
                <div class="category-actions">
                    <button @click="editCategory(category)" class="btn-edit">编辑</button>
                    <button @click="deleteCategory(category.id)" class="btn-delete" :disabled="getSentenceCount(category.id) > 0">删除</button>
                </div>
            </div>

            <div v-if="categories.length === 0" class="empty-state">
                <p>暂无分类</p>
            </div>
        </div>

        <!-- 编辑分类模态框 -->
        <div v-if="editingCategory" class="modal-overlay" @click="closeEditModal">
            <div class="modal-content" @click.stop>
                <div class="modal-header">
                    <h4>编辑分类</h4>
                    <button @click="closeEditModal" class="btn-close">&times;</button>
                </div>
                <form @submit.prevent="handleUpdateCategory">
                    <div class="form-group">
                        <label for="editCategoryName">分类名称：</label>
                        <input id="editCategoryName" v-model="editForm.name" type="text" required />
                    </div>
                    <div class="form-group">
                        <label for="editCategoryColor">颜色：</label>
                        <input id="editCategoryColor" v-model="editForm.color" type="color" class="color-input" />
                    </div>
                    <div class="form-group">
                        <label for="editCategoryDescription">描述：</label>
                        <textarea id="editCategoryDescription" v-model="editForm.description" rows="2"></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary">保存</button>
                        <button type="button" @click="closeEditModal" class="btn-secondary">取消</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { translationService } from '../services/translationService';
import type { Category } from '../types/translation';

const categories = ref<Category[]>([]);
const sentences = ref<any[]>([]);
const showAddForm = ref(false);
const editingCategory = ref<Category | null>(null);

const newCategory = ref({
    name: '',
    description: '',
    color: '#4CAF50'
});

const editForm = ref({
    name: '',
    description: '',
    color: '#4CAF50'
});

// 加载数据
const loadData = () => {
    categories.value = translationService.getCategories();
    sentences.value = translationService.getSentences();
};

// 获取分类下的句子数量
const getSentenceCount = (categoryId: string): number => {
    return sentences.value.filter((s) => s.category === categoryId).length;
};

// 处理添加分类
const handleAddCategory = () => {
    if (!newCategory.value.name.trim()) return;

    const category = translationService.addCategory({
        name: newCategory.value.name.trim(),
        description: newCategory.value.description.trim(),
        color: newCategory.value.color
    });

    if (category) {
        loadData();
        resetAddForm();
        showAddForm.value = false;
    }
};

// 重置添加表单
const resetAddForm = () => {
    newCategory.value = {
        name: '',
        description: '',
        color: '#4CAF50'
    };
};

// 编辑分类
const editCategory = (category: Category) => {
    editingCategory.value = category;
    editForm.value = {
        name: category.name,
        description: category.description || '',
        color: category.color || '#4CAF50'
    };
};

// 处理更新分类
const handleUpdateCategory = () => {
    if (!editingCategory.value || !editForm.value.name.trim()) return;

    const updated = translationService.updateCategory(editingCategory.value.id, {
        name: editForm.value.name.trim(),
        description: editForm.value.description.trim(),
        color: editForm.value.color
    });

    if (updated) {
        loadData();
        closeEditModal();
    }
};

// 关闭编辑模态框
const closeEditModal = () => {
    editingCategory.value = null;
    editForm.value = {
        name: '',
        description: '',
        color: '#4CAF50'
    };
};

// 删除分类
const deleteCategory = (id: string) => {
    const sentenceCount = getSentenceCount(id);
    if (sentenceCount > 0) {
        alert('该分类下还有句子，无法删除');
        return;
    }

    if (confirm('确定要删除这个分类吗？')) {
        const success = translationService.deleteCategory(id);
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
.category-manager {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
}

.manager-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.manager-header h3 {
    margin: 0;
    color: #333;
    font-size: 18px;
}

.btn-add {
    padding: 8px 16px;
    background: #4caf50;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.2s;
}

.btn-add:hover {
    background: #45a049;
}

.add-category-form {
    background: #f8f9fa;
    border-radius: 6px;
    padding: 16px;
    margin-bottom: 20px;
}

.form-row {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
}

.form-row .form-group {
    flex: 1;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 16px;
}

.form-group label {
    font-weight: 500;
    color: #555;
    font-size: 14px;
}

.form-group input,
.form-group textarea {
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #4caf50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.color-input {
    width: 50px;
    height: 40px;
    padding: 0;
    border: none;
    cursor: pointer;
}

.form-actions {
    display: flex;
    gap: 12px;
}

.btn-primary,
.btn-secondary {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-primary {
    background: #4caf50;
    color: white;
}

.btn-primary:hover {
    background: #45a049;
}

.btn-secondary {
    background: #f5f5f5;
    color: #666;
    border: 1px solid #ddd;
}

.btn-secondary:hover {
    background: #e0e0e0;
}

.categories-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.category-item {
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: box-shadow 0.2s;
}

.category-item:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.category-info {
    flex: 1;
}

.category-header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.category-color {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    flex-shrink: 0;
}

.category-details h4 {
    margin: 0 0 4px 0;
    color: #333;
    font-size: 16px;
}

.category-details p {
    margin: 0 0 4px 0;
    color: #666;
    font-size: 14px;
}

.sentence-count {
    font-size: 12px;
    color: #999;
}

.category-actions {
    display: flex;
    gap: 8px;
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

.btn-delete:hover:not(:disabled) {
    background: #d32f2f;
}

.btn-delete:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #666;
}

/* 模态框样式 */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    border-radius: 8px;
    padding: 20px;
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.modal-header h4 {
    margin: 0;
    color: #333;
}

.btn-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-close:hover {
    color: #333;
}

@media (max-width: 768px) {
    .form-row {
        flex-direction: column;
        gap: 0;
    }

    .category-item {
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
    }

    .category-actions {
        align-self: flex-end;
    }
}
</style>
