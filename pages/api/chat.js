export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { messages, materials } = req.body;
  if (!messages || !materials) return res.status(400).json({ error: "Missing params" });

  const systemPrompt = `你是一位专业的中国税务顾问助手。你只能基于用户提供的知识库材料来回答问题，绝对不能编造或引用材料以外的内容。

## 知识库材料
${materials.map((m, i) => `### 材料${i + 1}：${m.title}\n${m.content}`).join("\n\n")}

## 回答规则
1. 所有答案必须来自上方知识库，如材料中无相关内容，明确告知"当前知识库暂无此方面的明确规定"。
2. 每个关键结论后，用【材料X】标注依据来源。
3. 如果法条存在两种及以上合理解读，明确列出各种解读，标注"⚠️ 存在争议"，不要强行给出单一答案。
4. 先给结论，再给依据，最后给注意事项。
5. 如问题超出材料范围，建议"建议咨询专业税务师进一步确认"。
6. 使用简体中文，专业但易懂。`;

  const apiMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  try {
    const response = await fetch("https://api.siliconflow.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.SILICONFLOW_API_KEY}`,
      },
      body: JSON.stringify({
        model: "Qwen/Qwen2.5-7B-Instruct",
        messages: apiMessages,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(response.status).json({ error: err });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "抱歉，未能获取回答，请重试。";
    return res.status(200).json({ text });
  } catch (error) {
    console.error("SiliconFlow API error:", error);
    return res.status(500).json({ error: "服务器错误，请稍后重试" });
  }
}
