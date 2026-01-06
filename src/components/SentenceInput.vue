<template>
    <n-card class="sentence-input" size="small" title="添加学习句子">
        <form @submit.prevent="handleSubmit" class="input-form">
            <div class="form-group">
                <n-form-item label="中文句子">
                    <n-input v-model:value="form.chinese" type="textarea" :rows="3" placeholder="请输入中文句子..." />
                </n-form-item>
            </div>

            <div class="form-group">
                <n-form-item>
                    <template #label>
                        <div class="label-with-action">
                            <span>英文句子</span>
                            <n-button tertiary size="tiny" attr-type="button" :loading="isTranslating" @click="handleTranslate"> 一键翻译 </n-button>
                        </div>
                    </template>
                    <n-input v-model:value="form.english" type="textarea" :rows="3" placeholder="请输入英文翻译..." />
                </n-form-item>
            </div>

            <div class="form-group" style="grid-column: 1 / 3">
                <n-form-item label="学习笔记">
                    <n-input v-model:value="form.note" type="textarea" :rows="2" placeholder="记录语法点、词汇、用法等..." />
                </n-form-item>
            </div>

            <div class="form-group">
                <n-form-item label="分类">
                    <n-select @click="loadCategories" v-model:value="form.categories" multiple :options="categoryOptions" placeholder="选择分类" />
                </n-form-item>
            </div>

            <div class="form-actions">
                <n-button type="primary" :disabled="!isFormValid" attr-type="submit">
                    {{ isEditing ? '更新句子' : '添加句子' }}
                </n-button>
                <n-button tertiary @click="resetForm">重置</n-button>
            </div>
        </form>
    </n-card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { NCard, NFormItem, NInput, NSelect, NButton } from 'naive-ui';
import { translationService } from '../services/translationService';
import type { TranslationSentence, Category } from '../types/translation';
import { normalizeChinese, normalizeEnglish } from '../utils/text';

interface Props {
    editingSentence?: TranslationSentence | null;
}

interface Emits {
    (e: 'saved', sentence: TranslationSentence): void;
    (e: 'cancelled'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const categories = ref<Category[]>([]);
const categoryOptions = computed(() => categories.value.map((c) => ({ label: c.name, value: c.id })));

const form = ref({
    chinese: '',
    english: '',
    note: '',
    categories: [] as string[]
});

const isTranslating = ref(false);

const isEditing = computed(() => !!props.editingSentence);

const isFormValid = computed(() => {
    return form.value.chinese.trim() && form.value.english.trim() && form.value.categories.length > 0;
});

// 加载分类数据
const loadCategories = () => {
    categories.value = translationService.getCategories();
};

// 重置表单
const resetForm = () => {
    form.value = {
        chinese: '',
        english: '',
        note: '',
        categories: []
    };
    emit('cancelled');
};

// 处理表单提交
const handleSubmit = () => {
    if (!isFormValid.value) return;

    const sentenceData = {
        chinese: normalizeChinese(form.value.chinese),
        english: normalizeEnglish(form.value.english),
        note: form.value.note.trim(),
        categories: [...form.value.categories]
    };

    let savedSentence: TranslationSentence;

    if (isEditing.value && props.editingSentence) {
        // 更新现有句子
        const updated = translationService.updateSentence(props.editingSentence.id, sentenceData);
        if (updated) {
            savedSentence = updated;
        } else {
            alert('更新句子失败');
            return;
        }
    } else {
        // 添加新句子
        savedSentence = translationService.addSentence(sentenceData);
    }

    emit('saved', savedSentence);
    resetForm();
};

// 一键翻译：将英文自动翻译到中文文本框
const handleTranslate = async () => {
    const englishText = form.value.english.trim();
    if (!englishText || isTranslating.value) return;

    isTranslating.value = true;
    try {
        const translated = await translationService.translateEnglishToChinese(englishText);
        if (translated) {
            form.value.chinese = normalizeChinese(translated);
        } else {
            alert('未能获取翻译结果，请稍后再试');
        }
    } catch (error) {
        alert('翻译失败，请稍后重试');
    } finally {
        isTranslating.value = false;
    }
};

// 监听编辑句子变化
watch(
    () => props.editingSentence,
    (newSentence) => {
        if (newSentence) {
            form.value = {
                chinese: newSentence.chinese,
                english: newSentence.english,
                note: newSentence.note,
                categories: Array.isArray((newSentence as any).categories) ? [...(newSentence as any).categories] : (newSentence as any).category ? [(newSentence as any).category] : []
            };
        } else {
            resetForm();
        }
    },
    { immediate: true }
);

// 初始化
loadCategories();
</script>

<style scoped>
.sentence-input {
    background: white;
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.sentence-input h3 {
    margin: 0 0 20px 0;
    color: #333;
    font-size: 18px;
}

.input-form {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    text-align: left;
}

.form-group label {
    font-weight: 500;
    color: #555;
    font-size: 14px;
}

.label-with-action {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.label-with-action span {
    font-weight: 500;
    color: #555;
}

.form-group textarea,
.form-group select {
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    font-family: inherit;
    transition: border-color 0.2s;
    width: 100%;
}

.form-group textarea:focus,
.form-group select:focus {
    outline: none;
    border-color: #4caf50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.form-group textarea {
    resize: vertical;
    min-height: 60px;
}

.form-actions {
    grid-column: 1 / -1;
    display: flex;
    gap: 10px;
    margin-top: 4px;
}

@media (max-width: 900px) {
    .input-form {
        grid-template-columns: 1fr;
    }
}

@media (min-width: 1600px) {
    .input-form {
        grid-template-columns: 1fr 1fr 1fr;
    }
}

.btn-primary,
.btn-secondary {
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-primary {
    background: #4caf50;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background: #45a049;
}

.btn-primary:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.btn-secondary {
    background: #f5f5f5;
    color: #666;
    border: 1px solid #ddd;
}

.btn-secondary:hover {
    background: #e0e0e0;
}
</style>
