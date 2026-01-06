// 文本规范化工具

// 规范化中文：去除多余空格，并将英文标点替换为中文标点
export function normalizeChinese(input: string): string {
    if (!input) return '';
    let s = input.trim();
    // 替换英文标点为中文标点
    s = s.replace(/\,/g, '，').replace(/\./g, '。').replace(/\?/g, '？').replace(/!/g, '！').replace(/;/g, '；').replace(/:/g, '：');
    // 折叠多余空格
    s = s.replace(/\s+/g, ' ');
    // 去除中文标点前后多余空格
    s = s
        .replace(/\s+([，。！？；：])/g, '$1')
        .replace(/([（《“])\s+/g, '$1')
        .replace(/\s+([）》”])/g, '$1');
    return s;
}

// 规范化英文：首字母大写，末尾补句号（若末尾非 .!?），逗号后补空格，折叠多余空格
export function normalizeEnglish(input: string): string {
    if (!input) return '';
    let s = input.trim();
    // 折叠空格
    s = s.replace(/\s+/g, ' ');
    // 逗号后补空格
    s = s.replace(/,([^\s])/g, ', $1');
    // 首字母大写（不改变专有名词以外部分，这里只保证第一个字母）
    s = s.charAt(0).toUpperCase() + s.slice(1);
    // 末尾标点
    if (!/[.!?]$/.test(s)) {
        s = s + '.';
    }
    return s;
}
