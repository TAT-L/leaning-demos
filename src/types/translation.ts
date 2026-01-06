// 翻译学习数据类型定义
export interface TranslationSentence {
    id: string;
    chinese: string;
    english: string;
    note: string;
    categories: string[]; // 支持多个分类
    createdAt: string;
    updatedAt: string;
}

export interface Category {
    id: string;
    name: string;
    description?: string;
    color?: string;
}

export interface PracticeSession {
    id: string;
    categoryId?: string;
    sentences: TranslationSentence[];
    currentIndex: number;
    showEnglish: boolean;
    userAnswers: { [sentenceId: string]: string };
    createdAt: string;
}

export interface LearningData {
    sentences: TranslationSentence[];
    categories: Category[];
    practiceSessions: PracticeSession[];
}
