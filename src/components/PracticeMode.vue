<template>
    <div class="practice-mode">
        <div class="practice-header">
            <h3>翻译练习</h3>
            <div class="practice-controls">
                <n-select v-model:value="selectedCategories" multiple :options="categoryOptions" placeholder="选择分类" style="min-width: 220px" />
                <n-select v-model:value="orderMode" :options="orderOptions" style="min-width: 140px" @update:value="startNewSession" />
                <n-button type="primary" @click="startNewSession">开始练习</n-button>
            </div>
        </div>

        <!-- 练习会话 -->
        <div v-if="currentSession" class="practice-session">
            <div class="session-info">
                <div class="progress-info">
                    <span>进度：{{ currentIndex + 1 }} / {{ currentSession.sentences.length }}</span>
                    <div class="progress-bar">
                        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
                    </div>
                </div>
                <div class="session-controls">
                    <label class="hint-toggle"> <n-checkbox v-model:checked="showNoteHint" /> 显示笔记提示 </label>
                    <label class="hint-toggle">
                        对比：
                        <n-select v-model:value="diffMode" :options="diffOptions" size="small" class="diff-select" style="min-width: 120px" />
                    </label>
                    <label class="hint-toggle"><n-checkbox v-model:checked="ignoreCase" /> 忽略大小写</label>
                    <label class="hint-toggle"><n-checkbox v-model:checked="ignorePunct" /> 忽略标点</label>
                    <label class="hint-toggle"><n-checkbox v-model:checked="collapseSpaces" /> 合并多空格</label>
                    <button @click="toggleShowEnglish" class="btn-toggle">
                        {{ showEnglish ? '隐藏英文' : '显示英文' }}
                    </button>
                    <button @click="endSession" class="btn-end">结束练习</button>
                </div>
            </div>

            <!-- 当前句子 -->
            <div v-if="currentSentence" class="current-sentence">
                <div class="sentence-card">
                    <div class="chinese-section">
                        <h4>中文句子：</h4>
                        <div class="chinese-text">{{ currentSentence.chinese }}</div>
                    </div>

                    <div class="english-section">
                        <h4>英文翻译：</h4>
                        <div v-if="showEnglish" class="english-text">
                            {{ currentSentence.english }}
                        </div>
                        <div v-else class="english-placeholder">
                            <textarea v-model="userAnswer" placeholder="请输入你的英文翻译..." rows="3" class="answer-input"></textarea>
                        </div>
                    </div>

                    <div v-if="showEnglish && userAnswer.trim()" class="compare-section">
                        <h4>对比结果：</h4>
                        <div class="compare-row">
                            <span class="compare-label">你的答案：</span>
                            <span class="compare-text" v-html="answerDiffHtml"></span>
                        </div>
                        <div class="compare-row">
                            <span class="compare-label">正确答案：</span>
                            <span class="compare-text">{{ currentSentence.english }}</span>
                        </div>
                    </div>

                    <div v-if="(showEnglish || showNoteHint) && currentSentence.note" class="note-section">
                        <h4>学习笔记：</h4>
                        <div class="note-text">{{ currentSentence.note }}</div>
                    </div>

                    <div class="sentence-actions">
                        <button v-if="!showEnglish" @click="checkAnswer" :disabled="!userAnswer.trim()" class="btn-check">检查答案</button>
                        <button @click="nextSentence" class="btn-next">
                            {{ isLastSentence ? '完成练习' : '下一题' }}
                        </button>
                        <button @click="openEditModal" class="btn-secondary">编辑当前句子</button>
                    </div>
                </div>
            </div>

            <!-- 练习完成 -->
            <div v-if="isSessionComplete" class="session-complete">
                <h4>练习完成！</h4>
                <div class="completion-stats">
                    <p>总共练习了 {{ currentSession.sentences.length }} 个句子</p>
                    <p>完成时间：{{ formatDuration(sessionDuration) }}</p>
                </div>
                <div class="completion-actions">
                    <button @click="startNewSession" class="btn-primary">重新开始</button>
                    <button @click="reviewAnswers" class="btn-secondary">查看答案</button>
                </div>
            </div>
        </div>

        <!-- 无数据提示 -->
        <div v-else-if="!hasSentences" class="no-data">
            <p>暂无句子数据，请先添加一些学习句子</p>
        </div>

        <!-- 开始练习提示 -->
        <div v-else class="start-prompt">
            <p>选择分类后点击"开始练习"开始翻译练习</p>
        </div>

        <!-- 答案回顾模态框 -->
        <div v-if="showReviewModal" class="modal-overlay" @click="closeReviewModal">
            <div class="modal-content" @click.stop>
                <div class="modal-header">
                    <h4>答案回顾</h4>
                    <button @click="closeReviewModal" class="btn-close">&times;</button>
                </div>
                <div class="review-content">
                    <div v-for="(sentence, index) in currentSession?.sentences" :key="sentence.id" class="review-item">
                        <div class="review-header">
                            <span class="sentence-number">第 {{ index + 1 }} 题</span>
                            <span v-for="cid in (sentence as any).categories || []" :key="cid" class="category-tag" :style="{ backgroundColor: getCategoryColor(cid) }">
                                {{ getCategoryName(cid) }}
                            </span>
                        </div>
                        <div class="review-sentence">
                            <div class="chinese-text">{{ sentence.chinese }}</div>
                            <div class="english-text">{{ sentence.english }}</div>
                            <div v-if="sentence.note" class="note-text"><strong>笔记：</strong>{{ sentence.note }}</div>
                            <div>
                                <button class="btn-secondary" @click="openEditFromReview(sentence)">编辑</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 编辑句子模态框 -->
        <div v-if="showEditModal" class="modal-overlay" @click="closeEditModal">
            <div class="modal-content" @click.stop>
                <div class="modal-header">
                    <h4>编辑当前句子</h4>
                    <button @click="closeEditModal" class="btn-close">&times;</button>
                </div>
                <div class="edit-form">
                    <label class="form-label">中文</label>
                    <textarea v-model="editForm.chinese" rows="3" class="answer-input"></textarea>

                    <label class="form-label">英文</label>
                    <textarea v-model="editForm.english" rows="3" class="answer-input"></textarea>

                    <label class="form-label">笔记</label>
                    <textarea v-model="editForm.note" rows="2" class="answer-input"></textarea>

                    <label class="form-label">分类</label>
                    <n-select v-model:value="editForm.categories" multiple :options="categoryOptions" placeholder="选择分类" />

                    <div class="edit-actions">
                        <button class="btn-secondary" @click="closeEditModal">取消</button>
                        <button class="btn-primary" @click="saveEdit" :disabled="!canSaveEdit">保存</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { NSelect, NButton, NCheckbox } from 'naive-ui';
import { translationService } from '../services/translationService';
import type { PracticeSession, Category } from '../types/translation';
import { normalizeChinese, normalizeEnglish } from '../utils/text';

const categories = ref<Category[]>([]);
const currentSession = ref<PracticeSession | null>(null);
const selectedCategories = ref<string[]>([]);
// 练习顺序：desc=按创建时间从新到旧；asc=从旧到新；shuffle=随机
const orderMode = ref<'asc' | 'desc' | 'shuffle'>('desc');
const orderOptions = [
    { label: '最新优先', value: 'desc' },
    { label: '时间正序', value: 'asc' },
    { label: '随机顺序', value: 'shuffle' }
];
const diffOptions = [
    { label: '词级', value: 'word' },
    { label: '字符级', value: 'char' }
];
const categoryOptions = computed(() => categories.value.map((c) => ({ label: c.name, value: c.id })));
const userAnswer = ref('');
const showEnglish = ref(false);
const showNoteHint = ref(false);
const showReviewModal = ref(false);
const sessionStartTime = ref<Date | null>(null);
const diffMode = ref<'word' | 'char'>('word');
const ignoreCase = ref(true);
const ignorePunct = ref(true);
const collapseSpaces = ref(true);
const showEditModal = ref(false);
const editForm = ref<{ id: string; chinese: string; english: string; note: string; categories: string[] }>({ id: '', chinese: '', english: '', note: '', categories: [] });

const currentIndex = computed(() => currentSession.value?.currentIndex || 0);
const currentSentence = computed(() => {
    if (!currentSession.value) return null;
    return currentSession.value.sentences[currentIndex.value] || null;
});

// 文本差异高亮
const answerDiffHtml = computed(() => {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let user = (userAnswer.value || '').trim();
    let correct = (currentSentence.value?.english || '').trim();
    if (!user || !correct) return '';

    // 预处理（用于比较）
    const normalizeForCompare = (s: string) => {
        let t = s;
        if (collapseSpaces.value) t = t.replace(/\s+/g, ' ');
        if (ignorePunct.value) t = t.replace(/[.,!?;:()\[\]{}'"`]/g, '');
        if (ignoreCase.value) t = t.toLowerCase();
        return t;
    };

    const uComp = normalizeForCompare(user);
    const cComp = normalizeForCompare(correct);

    if (diffMode.value === 'word') {
        const uw = uComp.split(/\s+/);
        const cw = cComp.split(/\s+/);
        const maxLen = Math.max(uw.length, cw.length);
        const originalWords = user.replace(/\s+/g, ' ').split(' ');
        const pieces: string[] = [];
        for (let i = 0; i < maxLen; i++) {
            const u = uw[i] ?? '';
            const c = cw[i] ?? '';
            const orig = originalWords[i] ?? '';
            if (!u && c) {
                pieces.push(`<span class=\"diff-wrong\">${esc(orig || '(缺失)')}</span>`);
            } else if (u && !c) {
                pieces.push(`<span class=\"diff-wrong\">${esc(orig)}</span>`);
            } else if (u !== c) {
                pieces.push(`<span class=\"diff-wrong\">${esc(orig)}</span>`);
            } else {
                pieces.push(esc(orig));
            }
        }
        return pieces.join(' ');
    } else {
        // 字符级 LCS
        const a = uComp.split('');
        const b = cComp.split('');
        const n = a.length,
            m = b.length;
        const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
        for (let i = n - 1; i >= 0; i--) {
            for (let j = m - 1; j >= 0; j--) {
                dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
        const out: string[] = [];
        let i = 0,
            j = 0;
        while (i < n && j < m) {
            if (a[i] === b[j]) {
                out.push(esc(user[i]));
                i++;
                j++;
            } else if (dp[i + 1][j] >= dp[i][j + 1]) {
                out.push(`<span class=\"diff-wrong\">${esc(user[i] || '')}</span>`);
                i++;
            } else {
                out.push(`<span class=\"diff-wrong\">${esc('(缺失)')}</span>`);
                j++;
            }
        }
        while (i < n) {
            out.push(`<span class=\"diff-wrong\">${esc(user[i] || '')}</span>`);
            i++;
        }
        while (j < m) {
            out.push(`<span class=\"diff-wrong\">${esc('(缺失)')}</span>`);
            j++;
        }
        return out.join('');
    }
});

const isLastSentence = computed(() => {
    if (!currentSession.value) return false;
    return currentIndex.value >= currentSession.value.sentences.length - 1;
});

const isSessionComplete = computed(() => {
    if (!currentSession.value) return false;
    return currentIndex.value >= currentSession.value.sentences.length;
});

const progressPercentage = computed(() => {
    if (!currentSession.value || currentSession.value.sentences.length === 0) return 0;
    return ((currentIndex.value + 1) / currentSession.value.sentences.length) * 100;
});

const sessionDuration = computed(() => {
    if (!sessionStartTime.value) return 0;
    return Date.now() - sessionStartTime.value.getTime();
});

const hasSentences = computed(() => {
    const sentences = translationService.getSentences();
    return sentences.length > 0;
});

// 加载数据
const loadData = () => {
    categories.value = translationService.getCategories();
};

// 开始新的练习会话
const startNewSession = () => {
    let sentences = translationService.getSentences();
    if (selectedCategories.value.length) {
        sentences = sentences.filter((s: any) => Array.isArray(s.categories) && s.categories.some((cid: string) => selectedCategories.value.includes(cid)));
    }

    // 根据顺序模式排序或打乱
    if (orderMode.value === 'asc') {
        sentences = [...sentences].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (orderMode.value === 'desc') {
        sentences = [...sentences].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (orderMode.value === 'shuffle') {
        sentences = [...sentences].sort(() => Math.random() - 0.5);
    }

    if (sentences.length === 0) {
        alert('所选分类下没有句子，请先添加句子');
        return;
    }

    currentSession.value = translationService.createPracticeSessionWith(sentences, undefined);
    showEnglish.value = false;
    userAnswer.value = '';
    sessionStartTime.value = new Date();
};

// 切换显示英文
const toggleShowEnglish = () => {
    showEnglish.value = !showEnglish.value;
    if (currentSession.value) {
        translationService.updatePracticeSession(currentSession.value.id, {
            showEnglish: showEnglish.value
        });
    }
};

// 检查答案
const checkAnswer = () => {
    if (!userAnswer.value.trim()) return;

    // 保存用户答案
    if (currentSession.value && currentSentence.value) {
        currentSession.value.userAnswers[currentSentence.value.id] = userAnswer.value;
        translationService.updatePracticeSession(currentSession.value.id, {
            userAnswers: currentSession.value.userAnswers
        });
    }

    showEnglish.value = true;
};

// 下一题
const nextSentence = () => {
    if (!currentSession.value) return;

    if (isLastSentence.value) {
        // 完成练习
        currentSession.value = null;
        sessionStartTime.value = null;
    } else {
        // 下一题
        const newIndex = currentIndex.value + 1;
        if (currentSession.value) {
            currentSession.value.currentIndex = newIndex;
            translationService.updatePracticeSession(currentSession.value.id, {
                currentIndex: newIndex
            });
        }
        showEnglish.value = false;
        userAnswer.value = '';
    }
};

// 结束会话
const endSession = () => {
    if (confirm('确定要结束当前练习吗？')) {
        currentSession.value = null;
        sessionStartTime.value = null;
    }
};

// 查看答案
const reviewAnswers = () => {
    showReviewModal.value = true;
};

// 关闭回顾模态框
const closeReviewModal = () => {
    showReviewModal.value = false;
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

// 格式化持续时间
const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes > 0) {
        return `${minutes}分${remainingSeconds}秒`;
    } else {
        return `${remainingSeconds}秒`;
    }
};

onMounted(() => {
    loadData();
});

// 打开编辑弹窗
const openEditModal = () => {
    if (!currentSentence.value) return;
    const s: any = currentSentence.value;
    editForm.value = {
        id: s.id,
        chinese: s.chinese,
        english: s.english,
        note: s.note || '',
        categories: Array.isArray(s.categories) ? [...s.categories] : []
    };
    showEditModal.value = true;
};

const closeEditModal = () => {
    showEditModal.value = false;
};

const canSaveEdit = computed(() => {
    return editForm.value.chinese.trim().length > 0 && editForm.value.english.trim().length > 0 && editForm.value.categories.length > 0;
});

// 保存编辑
const saveEdit = () => {
    // 基于被编辑的 id 找到原始对象，确保保留其余字段（如 createdAt 等）
    const original = translationService.getSentences().find((s: any) => s.id === editForm.value.id) || currentSentence.value;
    if (!original) return;

    const updates = {
        chinese: normalizeChinese(editForm.value.chinese),
        english: normalizeEnglish(editForm.value.english),
        note: editForm.value.note.trim(),
        categories: [...editForm.value.categories]
    } as any;

    const updated = translationService.updateSentence((original as any).id, updates);
    if (!updated) {
        alert('更新句子失败');
        return;
    }

    // 同步当前会话里的该句子
    if (currentSession.value) {
        const idx = currentSession.value.sentences.findIndex((s) => s.id === updated.id);
        if (idx !== -1) {
            currentSession.value.sentences[idx] = updated as any;
        }
    }

    showEditModal.value = false;
};

// 从回顾列表打开编辑
const openEditFromReview = (sentence: any) => {
    editForm.value = {
        id: sentence.id,
        chinese: sentence.chinese,
        english: sentence.english,
        note: sentence.note || '',
        categories: Array.isArray(sentence.categories) ? [...sentence.categories] : []
    };
    showEditModal.value = true;
};
</script>

<style scoped>
.practice-mode {
    background: white;
    border-radius: 8px;
    padding: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.practice-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    flex-wrap: wrap;
    gap: 12px;
}

.practice-header h3 {
    margin: 0;
    color: #333;
    font-size: 18px;
}

.practice-controls {
    display: flex;
    gap: 12px;
    align-items: center;
}

.practice-controls select {
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
}

.practice-controls select + select {
    /* 第二个下拉更紧凑些 */
    min-width: 120px;
}

.btn-start {
    padding: 8px 16px;
    background: #4caf50;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.2s;
}

.btn-start:hover {
    background: #45a049;
}

.practice-session {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.session-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: #f8f9fa;
    border-radius: 6px;
    flex-wrap: wrap;
    gap: 12px;
}

.progress-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 200px;
}

.progress-bar {
    width: 100%;
    height: 8px;
    background: #e0e0e0;
    border-radius: 4px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: #4caf50;
    transition: width 0.3s ease;
}

.session-controls {
    display: flex;
    gap: 8px;
}

.hint-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #555;
    font-size: 13px;
    background: #eef6ff;
    border: 1px solid #d7e8ff;
    padding: 6px 10px;
    border-radius: 6px;
}

.diff-select {
    border: 1px solid #d7e8ff;
    background: #fff;
    border-radius: 4px;
    padding: 4px 6px;
    font-size: 12px;
}

.btn-toggle,
.btn-end {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s;
}

.btn-toggle {
    background: #2196f3;
    color: white;
}

.btn-toggle:hover {
    background: #1976d2;
}

.btn-end {
    background: #f44336;
    color: white;
}

.btn-end:hover {
    background: #d32f2f;
}

.current-sentence {
    display: flex;
    justify-content: center;
}

.sentence-card {
    width: 100%;
    max-width: 920px;
    border: 1px solid #ececec;
    border-radius: 8px;
    padding: 20px;
    background: #fafafa;
}

.chinese-section,
.english-section,
.note-section {
    margin-bottom: 20px;
}

.chinese-section h4,
.english-section h4,
.note-section h4 {
    margin: 0 0 12px 0;
    color: #333;
    font-size: 16px;
}

.chinese-text,
.english-text {
    font-size: 17px;
    line-height: 1.6;
    color: #333;
    padding: 12px;
    background: white;
    border-radius: 4px;
    border: 1px solid #e0e0e0;
}

.english-text {
    font-style: italic;
}

.english-placeholder {
    display: flex;
    flex-direction: column;
}

.answer-input {
    width: 100%;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    font-family: inherit;
    resize: vertical;
    min-height: 80px;
}

.answer-input:focus {
    outline: none;
    border-color: #4caf50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.compare-section {
    margin-top: 12px;
    padding: 12px;
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
}

.compare-row {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin-top: 6px;
}

.compare-label {
    color: #6b7280;
    font-size: 13px;
    flex: 0 0 auto;
}

.compare-text {
    font-size: 14px;
    line-height: 1.6;
}

.diff-wrong {
    color: #b91c1c;
    background: #fee2e2;
    padding: 0 2px;
    border-radius: 3px;
}

.note-text {
    font-size: 14px;
    color: #666;
    background: #fff3cd;
    padding: 12px;
    border-radius: 4px;
    border-left: 4px solid #ffc107;
}

.sentence-actions {
    display: flex;
    gap: 14px;
    justify-content: center;
    margin-top: 20px;
}

.btn-check,
.btn-next {
    padding: 10px 22px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s;
}

.btn-check {
    background: #ff9800;
    color: white;
}

.btn-check:hover:not(:disabled) {
    background: #f57c00;
}

.btn-check:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.btn-next {
    background: #4caf50;
    color: white;
}

.btn-next:hover {
    background: #45a049;
}

.session-complete {
    text-align: center;
    padding: 40px 20px;
}

.session-complete h4 {
    color: #4caf50;
    font-size: 24px;
    margin-bottom: 20px;
}

.completion-stats {
    margin-bottom: 20px;
    color: #666;
}

.completion-actions {
    display: flex;
    gap: 12px;
    justify-content: center;
}

.btn-primary,
.btn-secondary {
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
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
    background: #2196f3;
    color: white;
}

.btn-secondary:hover {
    background: #1976d2;
}

.no-data,
.start-prompt {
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
    max-width: 800px;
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

.review-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.review-item {
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 16px;
}

.review-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.sentence-number {
    font-weight: 500;
    color: #333;
}

.category-tag {
    padding: 4px 8px;
    border-radius: 12px;
    color: white;
    font-size: 12px;
    font-weight: 500;
}

.review-sentence {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.review-sentence .chinese-text,
.review-sentence .english-text {
    font-size: 14px;
    padding: 8px;
    background: #f8f9fa;
    border: none;
}

.review-sentence .note-text {
    font-size: 13px;
    padding: 8px;
    background: #fff3cd;
    border: none;
    border-left: 3px solid #ffc107;
}

@media (max-width: 768px) {
    .practice-header {
        flex-direction: column;
        align-items: stretch;
    }

    .practice-controls {
        flex-direction: column;
        gap: 8px;
    }

    .session-info {
        flex-direction: column;
        align-items: stretch;
    }

    .session-controls {
        justify-content: center;
    }

    .sentence-actions {
        flex-direction: column;
    }

    .completion-actions {
        flex-direction: column;
    }
}
</style>
