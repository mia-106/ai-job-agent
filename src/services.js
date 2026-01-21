// Storage Service - LocalStorage persistence
const StorageService = {
    STORAGE_KEY: 'zhigan_studio_state',
    
    save(state) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.error('保存状态失败:', error);
        }
    },
    
    load() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('加载状态失败:', error);
            return null;
        }
    },
    
    clear() {
        localStorage.removeItem(this.STORAGE_KEY);
    }
};

// DeepSeek API Service
const DeepSeekService = {
    baseURL: 'https://api.deepseek.com/v1',
    
    async chat(messages, apiKey, temperature = 0) {
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: messages,
                    temperature: temperature,
                    stream: false
                })
            });
            
            if (!response.ok) {
                throw new Error(`API 请求失败: ${response.status}`);
            }
            
            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('DeepSeek API 错误:', error);
            throw error;
        }
    },
    
    // Parse JSON from response, handle markdown-wrapped JSON
    parseJSON(text) {
        try {
            // Try direct parse first
            return JSON.parse(text);
        } catch {
            // Try to extract JSON from markdown code blocks
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1]);
            }
            // Try to extract any JSON object
            const objectMatch = text.match(/\{[\s\S]*\}/);
            if (objectMatch) {
                return JSON.parse(objectMatch[0]);
            }
            throw new Error('无法解析 JSON 响应');
        }
    }
};

// PDF Service - Extract text from PDF
const PDFService = {
    async extractText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async function(e) {
                try {
                    // For now, return a placeholder. In production, use PDF.js
                    // This would require loading PDF.js library
                    const text = await PDFService._parsePDFWithPDFJS(e.target.result);
                    resolve(text);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(new Error('PDF 读取失败'));
            reader.readAsArrayBuffer(file);
        });
    },
    
    async _parsePDFWithPDFJS(arrayBuffer) {
        // Placeholder - would use PDF.js in production
        // For now, return a message
        return "PDF 文本提取功能需要 PDF.js 库支持。请在实际部署时集成 PDF.js。";
    }
};

// Export services
window.StorageService = StorageService;
window.DeepSeekService = DeepSeekService;
window.PDFService = PDFService;
