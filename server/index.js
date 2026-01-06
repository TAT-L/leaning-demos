// 简易后端服务：持久化学习数据（文件存储）
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const TRANSLATE_ENDPOINT = 'https://libretranslate.de/translate';

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'learning-data.json');
console.log(DATA_FILE);
function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DATA_FILE)) {
        const initial = { sentences: [], categories: [], practiceSessions: [] };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    }
}

function readData() {
    ensureDataFile();
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(content);
}

function writeData(data) {
    ensureDataFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// 获取全部数据
app.get('/api/data', (req, res) => {
    res.json(readData());
});

// 覆盖写入全部数据（导入/同步）
app.post('/api/data', (req, res) => {
    const body = req.body || {};
    if (!body || typeof body !== 'object') return res.status(400).json({ message: 'Invalid payload' });
    writeData(body);
    res.json({ ok: true });
});

// 句子 CRUD（最少化实现）
app.get('/api/sentences', (req, res) => {
    const data = readData();
    res.json(data.sentences || []);
});

app.post('/api/sentences', (req, res) => {
    const data = readData();
    const payload = req.body;
    if (!payload || !payload.chinese || !payload.english || !payload.category) {
        return res.status(400).json({ message: 'Missing fields' });
    }
    const id = payload.id || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const now = new Date().toISOString();
    const sentence = { id, createdAt: payload.createdAt || now, updatedAt: now, note: '', ...payload };
    data.sentences.push(sentence);
    writeData(data);
    res.json(sentence);
});

app.put('/api/sentences/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;
    const idx = (data.sentences || []).findIndex((s) => s.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    data.sentences[idx] = { ...data.sentences[idx], ...req.body, updatedAt: new Date().toISOString() };
    writeData(data);
    res.json(data.sentences[idx]);
});

app.delete('/api/sentences/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;
    const idx = (data.sentences || []).findIndex((s) => s.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    data.sentences.splice(idx, 1);
    writeData(data);
    res.json({ ok: true });
});

// 分类简单读写
app.get('/api/categories', (req, res) => {
    const data = readData();
    res.json(data.categories || []);
});

app.post('/api/categories', (req, res) => {
    const data = readData();
    const payload = req.body;
    if (!payload || !payload.name) return res.status(400).json({ message: 'Missing name' });
    const id = payload.id || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const category = { id, description: '', color: '#4CAF50', ...payload };
    data.categories.push(category);
    writeData(data);
    res.json(category);
});

app.put('/api/categories/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;
    const idx = (data.categories || []).findIndex((c) => c.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    data.categories[idx] = { ...data.categories[idx], ...req.body };
    writeData(data);
    res.json(data.categories[idx]);
});

app.delete('/api/categories/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;
    if ((data.sentences || []).some((s) => s.category === id)) {
        return res.status(400).json({ message: 'Category in use' });
    }
    const idx = (data.categories || []).findIndex((c) => c.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    data.categories.splice(idx, 1);
    writeData(data);
    res.json({ ok: true });
});

// 英译中一键翻译
app.post('/api/translate', async (req, res) => {
    const text = (req.body?.text || '').trim();
    if (!text) {
        return res.status(400).json({ message: 'Missing text' });
    }

    try {
        const response = await fetch(TRANSLATE_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                q: text,
                source: 'en',
                target: 'zh',
                format: 'text'
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Translate API error: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        const translatedText = data?.translatedText || data?.translation || '';
        res.json({ translatedText });
    } catch (error) {
        console.error('Translation request failed:', error);
        res.status(502).json({ message: '翻译服务暂不可用，请稍后再试' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '10.196.207.230', () => {
    console.log(`API server listening on 10.241.68.230:${PORT}`);
});
