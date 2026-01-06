import type { TranslationSentence, Category, PracticeSession, LearningData } from '../types/translation';

// 数据存储键名
const STORAGE_KEY = 'english-translation-data';
// 后端 API 基础地址：优先使用环境变量，否则自动匹配当前主机 + 3001 端口
const API_BASE = import.meta.env.VITE_API_BASE || `${window.location.protocol}//${window.location.hostname}:${import.meta.env.VITE_API_PORT || '3001'}`;
console.log(API_BASE);
// 默认分类
const DEFAULT_CATEGORIES: Category[] = [
    { id: '1', name: '日常对话', description: '日常生活中的常用对话', color: '#4CAF50' },
    { id: '2', name: '商务英语', description: '商务场合使用的英语', color: '#2196F3' },
    { id: '3', name: '旅游英语', description: '旅游时使用的英语', color: '#FF9800' },
    { id: '4', name: '学术英语', description: '学术写作和表达', color: '#9C27B0' },
    { id: '5', name: '其他', description: '其他分类', color: '#607D8B' }
];

class TranslationService {
    private data: LearningData;

    constructor() {
        this.data = this.loadData();
        // 后台拉取最新数据，拉取成功则覆盖本地
        this.loadFromServer();
    }

    // 加载数据
    private loadData(): LearningData {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                // 迁移旧数据：将单分类字段迁移为多分类数组
                const migratedSentences = (parsed.sentences || []).map((s: any) => {
                    if (Array.isArray(s.categories)) return s;
                    const categoryId = s.category ?? '';
                    const categories = categoryId ? [categoryId] : [];
                    const { category, ...rest } = s;
                    return { ...rest, categories };
                });
                return {
                    sentences: migratedSentences,
                    categories: parsed.categories || DEFAULT_CATEGORIES,
                    practiceSessions: parsed.practiceSessions || []
                };
            }
        } catch (error) {
            console.error('加载数据失败:', error);
        }

        return {
            sentences: [],
            categories: DEFAULT_CATEGORIES,
            practiceSessions: []
        };
    }

    // 保存数据
    private saveData(): void {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (error) {
            console.error('保存数据失败:', error);
        }
        // 将数据同步到后端（失败则忽略，继续使用本地数据）
        this.syncToServer();
    }

    // 从后端加载数据（成功则覆盖本地并持久化到 localStorage）
    private async loadFromServer(): Promise<void> {
        try {
            const res = await fetch(`${API_BASE}/api/data`);
            if (!res.ok) return;
            const remote = await res.json();
            this.data = {
                sentences: Array.isArray(remote?.sentences) ? remote.sentences : [],
                categories: Array.isArray(remote?.categories) && remote.categories.length > 0 ? remote.categories : DEFAULT_CATEGORIES,
                practiceSessions: Array.isArray(remote?.practiceSessions) ? remote.practiceSessions : []
            };
            this.saveData();
        } catch (e) {
            // 网络不可达时忽略，继续使用本地
        }
    }

    // 同步当前内存数据到后端
    private async syncToServer(): Promise<void> {
        try {
            await fetch(`${API_BASE}/api/data`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.data)
            });
        } catch (e) {
            // 忽略错误，保留本地数据
        }
    }

    // 一键翻译：将英文翻译为中文
    async translateEnglishToChinese(text: string): Promise<string> {
        const payload = text?.trim();
        if (!payload) return '';

        try {
            const res = await fetch(`${API_BASE}/api/translate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: payload })
            });
            if (!res.ok) throw new Error('翻译请求失败');
            const data = await res.json();
            return typeof data?.translatedText === 'string' ? data.translatedText : '';
        } catch (error) {
            console.error('调用一键翻译接口失败:', error);
            throw error;
        }
    }

    // 生成唯一ID
    private generateId(): string {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 句子管理
    addSentence(sentence: Omit<TranslationSentence, 'id' | 'createdAt' | 'updatedAt'>): TranslationSentence {
        const newSentence: TranslationSentence = {
            ...sentence,
            id: this.generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.data.sentences.push(newSentence);
        this.saveData();
        return newSentence;
    }

    updateSentence(id: string, updates: Partial<Omit<TranslationSentence, 'id' | 'createdAt'>>): TranslationSentence | null {
        const index = this.data.sentences.findIndex((s) => s.id === id);
        if (index === -1) return null;

        this.data.sentences[index] = {
            ...this.data.sentences[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this.saveData();
        return this.data.sentences[index];
    }

    deleteSentence(id: string): boolean {
        const index = this.data.sentences.findIndex((s) => s.id === id);
        if (index === -1) return false;

        this.data.sentences.splice(index, 1);
        this.saveData();
        return true;
    }

    getSentences(): TranslationSentence[] {
        return [...this.data.sentences];
    }

    getSentencesByCategory(categoryId: string): TranslationSentence[] {
        return this.data.sentences.filter((s) => Array.isArray(s.categories) && s.categories.includes(categoryId));
    }

    // 分类管理
    addCategory(category: Omit<Category, 'id'>): Category {
        const newCategory: Category = {
            ...category,
            id: this.generateId()
        };

        this.data.categories.push(newCategory);
        this.saveData();
        return newCategory;
    }

    updateCategory(id: string, updates: Partial<Omit<Category, 'id'>>): Category | null {
        const index = this.data.categories.findIndex((c) => c.id === id);
        if (index === -1) return null;

        this.data.categories[index] = {
            ...this.data.categories[index],
            ...updates
        };

        this.saveData();
        return this.data.categories[index];
    }

    deleteCategory(id: string): boolean {
        // 检查是否有句子使用此分类
        const hasSentences = this.data.sentences.some((s) => Array.isArray(s.categories) && s.categories.includes(id));
        if (hasSentences) {
            return false; // 不能删除有句子使用的分类
        }

        const index = this.data.categories.findIndex((c) => c.id === id);
        if (index === -1) return false;

        this.data.categories.splice(index, 1);
        this.saveData();
        return true;
    }

    getCategories(): Category[] {
        return [...this.data.categories];
    }

    getCategoryById(id: string): Category | null {
        return this.data.categories.find((c) => c.id === id) || null;
    }

    // 练习会话管理
    createPracticeSession(categoryId?: string): PracticeSession {
        const sentences = categoryId ? this.getSentencesByCategory(categoryId) : this.getSentences();

        const newSession: PracticeSession = {
            id: this.generateId(),
            categoryId,
            sentences: [...sentences],
            currentIndex: 0,
            showEnglish: false,
            userAnswers: {},
            createdAt: new Date().toISOString()
        };

        this.data.practiceSessions.push(newSession);
        this.saveData();
        return newSession;
    }

    updatePracticeSession(id: string, updates: Partial<Omit<PracticeSession, 'id' | 'createdAt'>>): PracticeSession | null {
        const index = this.data.practiceSessions.findIndex((s) => s.id === id);
        if (index === -1) return null;

        this.data.practiceSessions[index] = {
            ...this.data.practiceSessions[index],
            ...updates
        };

        this.saveData();
        return this.data.practiceSessions[index];
    }

    getPracticeSession(id: string): PracticeSession | null {
        return this.data.practiceSessions.find((s) => s.id === id) || null;
    }

    getLatestPracticeSession(): PracticeSession | null {
        if (this.data.practiceSessions.length === 0) return null;
        return this.data.practiceSessions[this.data.practiceSessions.length - 1];
    }

    getPracticeSessionsCount(): number {
        return this.data.practiceSessions.length;
    }

    // 使用指定句子集合创建会话（用于自定义排序/筛选）
    createPracticeSessionWith(sentences: TranslationSentence[], categoryId?: string): PracticeSession {
        const newSession: PracticeSession = {
            id: this.generateId(),
            categoryId,
            sentences: [...sentences],
            currentIndex: 0,
            showEnglish: false,
            userAnswers: {},
            createdAt: new Date().toISOString()
        };

        this.data.practiceSessions.push(newSession);
        this.saveData();
        return newSession;
    }

    // 导出数据
    exportData(): string {
        return JSON.stringify(this.data, null, 2);
    }

    // 导入数据
    importData(jsonData: string): boolean {
        try {
            const imported = JSON.parse(jsonData);
            if (imported.sentences && imported.categories) {
                this.data = imported;
                this.saveData();
                return true;
            }
        } catch (error) {
            console.error('导入数据失败:', error);
        }
        return false;
    }

    // 清空所有数据
    clearAllData(): void {
        this.data = {
            sentences: [],
            categories: DEFAULT_CATEGORIES,
            practiceSessions: []
        };
        this.saveData();
    }
}

// 创建单例实例
export const translationService = new TranslationService();
