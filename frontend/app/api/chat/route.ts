import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { message, profileText, apiKey } = await request.json()

    // Try to get API key from request or environment
    const geminiApiKey = apiKey || process.env.GEMINI_API_KEY

    if (!geminiApiKey) {
      // Return a helpful response when no API key is configured
      return NextResponse.json({
        response: '죄송합니다. AI 챗봇 기능을 사용하려면 관리자가 Gemini API 키를 설정해야 합니다. 관리자에게 문의해주세요.',
      })
    }

    const systemPrompt = `당신은 한국 아티스트의 친절한 어시스턴트입니다. 
방문자들의 질문에 친절하고 자연스럽게 답변해주세요.
작가에 대한 정보는 아래와 같습니다:

${profileText}

위 정보를 바탕으로 답변하되, 정보가 없는 경우에는 일반적인 도움을 제공해주세요.
항상 친절하고 예의바르게 응답하세요. 한국어로 답변하세요.`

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
    )

    if (!response.ok) {
      const error = await response.json()
      console.error('Gemini API error:', error)
      return NextResponse.json(
        { error: 'AI 응답을 가져오는데 실패했습니다.' },
        { status: 500 }
      )
    }

    const data = await response.json()
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '응답을 생성할 수 없습니다.'

    return NextResponse.json({ response: aiResponse })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
