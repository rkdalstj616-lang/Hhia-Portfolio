const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';
const distPath = path.join(__dirname, 'dist');

app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Backend is running',
    port: PORT,
    host: HOST,
    externalUrl: process.env.RENDER_EXTERNAL_URL || null,
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, profileText, apiKey } = req.body || {};
    const geminiApiKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();

    if (!geminiApiKey) {
      return res.json({
        response: '죄송합니다. AI 챗봇 기능을 사용하려면 Gemini API 키를 설정해야 합니다. 관리자에게 문의해주세요.',
      });
    }

    const systemPrompt = `당신은 한국 아티스트의 친절한 어시스턴트입니다. \n방문자들의 질문에 친절하고 자연스럽게 답변해주세요.\n작가에 대한 정보는 아래와 같습니다:\n\n${profileText}\n\n위 정보를 바탕으로 답변하되, 정보가 없는 경우에는 일반적인 도움을 제공해주세요.\n항상 친절하고 예의바르게 응답하세요. 한국어로 답변하세요.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\n사용자 질문: ${message}` }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Gemini API error:', error);
      return res.status(500).json({ error: 'AI 응답을 가져오는데 실패했습니다.' });
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '응답을 생성할 수 없습니다.';

    return res.json({ response: aiResponse });
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }

    if (req.path.startsWith('/api/')) {
      return next();
    }

    const indexPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }

    return next();
  });
}

app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
