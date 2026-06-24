import {
  type XiaohongshuCopyInput,
  type XiaohongshuCopyOutput,
  xiaohongshuCopyOutputSchema,
} from "@/modules/ai-tools/xiaohongshu";

const VOLCENGINE_API_KEY = process.env.VOLCENGINE_API_KEY ?? "";
const VOLCENGINE_BASE_URL = process.env.VOLCENGINE_BASE_URL ?? "";
const VOLCENGINE_MODEL = process.env.VOLCENGINE_MODEL ?? "";

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export function getVolcengineModel() {
  return VOLCENGINE_MODEL;
}

function assertConfigured() {
  if (!VOLCENGINE_API_KEY || !VOLCENGINE_BASE_URL || !VOLCENGINE_MODEL) {
    throw new Error("Volcengine AI is not configured");
  }
}

function stripCodeFence(content: string) {
  return content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function parseJsonContent(content: string) {
  const stripped = stripCodeFence(content);

  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf("{");
    const end = stripped.lastIndexOf("}");

    if (start < 0 || end <= start) {
      throw new Error("Volcengine response did not contain JSON");
    }

    return JSON.parse(stripped.slice(start, end + 1));
  }
}

function getLengthInstruction(length: XiaohongshuCopyInput["length"]) {
  switch (length) {
    case "short":
      return "正文 150-250 字";
    case "medium":
      return "正文 300-500 字";
    case "long":
      return "正文 600-800 字";
  }
}

function buildPrompt(input: XiaohongshuCopyInput) {
  return [
    "你是资深小红书内容策划，擅长给通用小红书博主生成真实、可发布、平台语感自然的中文文案。",
    "请严格输出 JSON，不要输出 Markdown，不要解释 JSON 之外的内容。",
    "输出结构必须是：",
    '{"titles":["标题1","标题2","标题3","标题4","标题5"],"coverText":"封面文案","body":"正文","hashtags":["标签"],"commentGuide":"评论区引导","strategyNote":"写作策略说明"}',
    "要求：",
    "- 标题 5 个，每个标题都要有小红书风格，但不要夸大承诺。",
    "- 标签 8-12 个，不要带空格，可以带 #。",
    "- 正文要有真实分享感、清晰分段和可执行信息。",
    "- 避免医疗、金融、绝对化、虚假承诺和平台敏感表达。",
    `- ${getLengthInstruction(input.length)}。`,
    input.conversionFocused
      ? "- 内容允许有轻度转化导向，但必须自然，不要硬广。"
      : "- 内容以分享和种草为主，不要硬广。",
    "",
    "用户输入：",
    `主题/产品：${input.topic}`,
    `目标人群：${input.audience}`,
    `内容类型：${input.contentType}`,
    `核心卖点/要点：${input.keyPoints}`,
    `语气风格：${input.tone}`,
    input.mustInclude ? `必须包含词：${input.mustInclude}` : "",
    input.avoid ? `避免提到：${input.avoid}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function generateXiaohongshuCopyWithVolcengine(
  input: XiaohongshuCopyInput,
): Promise<XiaohongshuCopyOutput> {
  assertConfigured();

  const response = await fetch(VOLCENGINE_BASE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${VOLCENGINE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: VOLCENGINE_MODEL,
      messages: [
        {
          role: "system",
          content: "你只输出可解析 JSON。",
        },
        {
          role: "user",
          content: buildPrompt(input),
        },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    }),
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Volcengine request failed with ${response.status}: ${responseText.slice(0, 500)}`,
    );
  }

  const data = JSON.parse(responseText) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Volcengine response did not include message content");
  }

  return xiaohongshuCopyOutputSchema.parse(parseJsonContent(content));
}
