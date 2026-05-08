import { GoogleGenAI } from "@google/genai";

// Rotate through multiple Gemini keys using Vite environment variables
const GEMINI_KEYS = [
  import.meta.env.VITE_GEMINI_API_KEY_1,
  import.meta.env.VITE_GEMINI_API_KEY_2,
  import.meta.env.VITE_GEMINI_API_KEY_3,
  import.meta.env.VITE_GEMINI_API_KEY_4,
  import.meta.env.VITE_GEMINI_API_KEY_5,
  process.env.GEMINI_API_KEY, // Default fallback from platform
].filter(Boolean) as string[];

const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

let currentKeyIndex = 0;

/**
 * Rotates to the next Gemini key in the list.
 */
function rotateKey() {
  currentKeyIndex = (currentKeyIndex + 1) % GEMINI_KEYS.length;
}

/**
 * Orchestrates AI text generation with rotation and fallback.
 */
export async function performAIOperation(prompt: string, systemInstruction?: string): Promise<string> {
  // 1. Try Gemini Keys with Rotation
  for (let attempt = 0; attempt < GEMINI_KEYS.length; attempt++) {
    const activeKey = GEMINI_KEYS[currentKeyIndex];
    try {
      const ai = new GoogleGenAI({ apiKey: activeKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined,
      });

      if (response.text) {
        return response.text;
      }
      throw new Error("Empty response from Gemini");
    } catch (error) {
      console.warn(`Gemini operation failed with Key ${currentKeyIndex + 1}. Attempting rotation...`, error);
      rotateKey();
    }
  }

  // 2. Final Fallback to OpenRouter (if enabled)
  if (OPENROUTER_KEY) {
    console.log("Gemini rotation exhausted. Falling back to OpenRouter...");
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "Story Analysis Library Elite",
        },
        body: JSON.stringify({
          model: "google/gemini-2.0-flash-001",
          messages: [
            ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
            { role: "user", content: prompt }
          ],
        }),
      });

      const data = await response.json();
      if (data.choices?.[0]?.message?.content) {
        return data.choices[0].message.content;
      }
      throw new Error(data.error?.message || "Empty response from OpenRouter");
    } catch (error) {
      console.error("OpenRouter fallback failed:", error);
    }
  }

  throw new Error("All AI providers are currently unavailable. Please verify your API keys in the Secrets panel.");
}

/**
 * Specifically for refining text analysis using the elite library style.
 */
export async function refineAnalysisText(text: string): Promise<string> {
  const prompt = `أرجو مراجعة وتحسين النص التحليلي التالي بأسلوب أدبي رفيع يليق بمحللة من النخبة. حافظي على جوهر التحليل ولكن اجعليه أكثر هيبة وعمقاً:\n\n"${text}"`;
  const systemInstruction = "أنتِ مساعدة ذكية متخصصة في النقد الأدبي الرفيع. لغتكِ عربية فصحى وشاعرية، وتستخدمين مصطلحات تليق بالأجواء الغامضة والمستوحاة من الأدب الكلاسيكي والنخبوية.";
  
  return performAIOperation(prompt, systemInstruction);
}
