import { GoogleGenAI, Type } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateEncouragement = async (taskName: string, childName: string, streak: number): Promise<string> => {
  const ai = getClient();
  if (!ai) return `太棒了 ${childName}！你完成了 ${taskName}！继续加油！`;

  try {
    const prompt = `
      你是一个像幼儿园老师一样温柔、活泼的AI助手，名字叫“星星助手”。
      小朋友 ${childName} 刚刚完成了任务：“${taskName}”。
      目前的连续打卡记录是 ${streak} 天。
      请用中文生成一段简短的（30字以内）、充满童趣和鼓励的话。
      如果坚持了很多天，要特别表扬坚持不懈。
      语气要非常夸张、开心，多用感叹号和Emoji。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || `好样的 ${childName}！你完成了任务！`;
  } catch (error) {
    console.error("Gemini encouragement error:", error);
    return `哇！${childName}真棒！完成任务啦！`;
  }
};

export const generateTaskIdeas = async (age: number): Promise<Array<{title: string, points: number}>> => {
  const ai = getClient();
  if (!ai) return [];

  try {
    const prompt = `请为 ${age} 岁的小朋友推荐 5 个适合的日常打卡任务。`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: '任务名称，中文',
              },
              points: {
                type: Type.NUMBER,
                description: '建议奖励积分 1-5',
              },
            },
            required: ['title', 'points'],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini ideas error:", error);
    return [];
  }
};