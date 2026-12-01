import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize server-side Gemini AI instance
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Endpoint: AI Dual-Lens Penetration Audit
app.post('/api/audit', async (req, res) => {
  try {
    const { subject, sector, background } = req.body;

    if (!subject) {
      return res.status(400).json({ error: '请提供待穿透审计的金融标的或交易结构' });
    }

    const prompt = `
你是一位曾任顶级投行风控总监、证监会专项巡视稽查组与央行金融稳定局的资深金融穿透审计专家。
请对以下金融交易模式/产品/标的进行硬核的“市场双棱镜”穿透式审计：

【审计标的】：${subject}
【所属板块】：${sector || '综合金融'}
【背景补充】：${background || '无'}

请严格按照专业、真实、冷峻且深度的金融实相进行解码，剖析其“纸面合规流程”、“底层黑箱潜规则利益链”、“监管穿透审计铁证”以及“各方博弈利益动因”，严禁空洞套话。输出JSON格式：
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: '你精通中国及全球金融市场的制度缝隙、资管通道、监管套利、量化对冲及地下资金过桥机制，风格冷峻一针见血，直击利益分配本质。',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectName: { type: Type.STRING },
            dissonanceDelta: { type: Type.STRING, description: '如“利益偏差度 85% / 隐性成本高出公开票面 240BP”' },
            paperCompliance: {
              type: Type.OBJECT,
              properties: {
                modelName: { type: Type.STRING },
                officialDescription: { type: Type.STRING },
                complianceStamps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['modelName', 'officialDescription', 'complianceStamps']
            },
            blackboxReality: {
              type: Type.OBJECT,
              properties: {
                slangCode: { type: Type.STRING },
                hiddenMechanism: { type: Type.STRING },
                rentExtractionSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                insiderLaw: { type: Type.STRING }
              },
              required: ['slangCode', 'hiddenMechanism', 'rentExtractionSteps', 'insiderLaw']
            },
            auditEvidence: {
              type: Type.OBJECT,
              properties: {
                keySmokingGun: { type: Type.STRING },
                violatedArticle: { type: Type.STRING },
                auditConclusion: { type: Type.STRING }
              },
              required: ['keySmokingGun', 'violatedArticle', 'auditConclusion']
            },
            gameParticipants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  entity: { type: Type.STRING },
                  role: { type: Type.STRING },
                  statedMotive: { type: Type.STRING },
                  actualIncentive: { type: Type.STRING },
                  hiddenRisk: { type: Type.STRING },
                  outcomeVerdict: { type: Type.STRING, description: '暴利收割 | 风险转嫁 | 终极买单 | 制度套利' }
                },
                required: ['entity', 'role', 'statedMotive', 'actualIncentive', 'hiddenRisk', 'outcomeVerdict']
              }
            }
          },
          required: ['subjectName', 'dissonanceDelta', 'paperCompliance', 'blackboxReality', 'auditEvidence', 'gameParticipants']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: unknown) {
    console.error('Audit API error:', error);
    const err = error as Error;
    return res.status(500).json({ error: err.message || '穿透审计执行异常' });
  }
});

// Setup Vite or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
