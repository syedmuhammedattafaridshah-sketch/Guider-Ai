import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const API_KEY = process.env.GEMINI_API_KEY || '';

export const getGeminiModel = (modelName: string = "gemini-3-flash-preview") => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  return ai;
};

export const generateToolAnalysis = async (query: string, mode: 'problem-solver' | 'deep-dive' | 'trend-analyst', language: 'en' | 'ur' = 'en') => {
  const ai = getGeminiModel();
  
  const systemInstructions = {
    'problem-solver': `You are an AI research expert. The user has a problem: "${query}". 
    1. Identify the top 3-5 AI tools that solve this.
    2. For each tool, provide: name, url, reasoned explanation of why it fits, and a confidence score (0-100).
    3. Return a JSON array of objects.`,
    
    'deep-dive': `You are a Deep-Dive Analyst. Provide a comprehensive 10-slide report for the AI tool: "${query}".
    Slides must cover:
    1. Executive Summary
    2. Architecture (models, APIs, frameworks)
    3. Core Capabilities
    4. Real-world Use Cases (industry-specific)
    5. Technical Specifications (latency, formats)
    6. Pricing Tiers & Value Prop
    7. Competitive Landscape (differentiators)
    8. User Sentiment (aggregated reviews)
    9. Future Roadmap/Trends
    10. Final Verdict
    Return a JSON object with 'name', 'url', and 'slides' (array of {title, content}).`,
    
    'trend-analyst': `You are a Trend Analyst. Analyze the latest AI trends for: "${query}".
    Provide:
    1. Emerging tools in this space.
    2. Adoption curves (low/medium/high).
    3. Expert commentary.
    4. Future predictions.
    Return a JSON object with 'trendingTools' (array), 'adoptionCurve', and 'expertCommentary'.`
  };

  const prompt = `${systemInstructions[mode]}. 
  IMPORTANT: Respond in ${language === 'en' ? 'English' : 'Urdu'}. 
  Ensure the JSON structure is strictly followed.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }]
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse AI response:", e);
    return mode === 'problem-solver' ? [] : {};
  }
};

export const generateSearchSuggestions = async (query: string) => {
  if (!query || query.length < 2) return [];
  const ai = getGeminiModel();
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide 5 real-time search suggestions for AI tools or topics related to: "${query}". Return as a simple JSON array of strings.`,
    config: { responseMimeType: "application/json" }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    return [];
  }
};

export const translateContent = async (content: any, targetLang: 'en' | 'ur') => {
  const ai = getGeminiModel();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following AI tool data into ${targetLang === 'en' ? 'English' : 'Urdu'}. 
    Maintain the JSON structure. Content: ${JSON.stringify(content)}`,
    config: { responseMimeType: "application/json" }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return content;
  }
};

export const generateEnhancedPrompt = async (roughIdea: string, style: string = 'balanced') => {
  const ai = getGeminiModel("gemini-3.1-pro-preview");
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `CRITICAL MISSION: You are a World-Class Elite Prompt Engineer. 
    Your absolute priority is to provide a 100% focused, high-impact enhancement of the following rough idea. 
    You must apply "100 EFFECTS" of improvement: maximizing clarity, depth, persona-driven logic, and output precision.
    
    Rough Idea: "${roughIdea}"
    Style: ${style}
    
    STRICT REQUIREMENTS:
    1. 100% FORCED FOCUS on modifying and improving. Do not just rephrase; RECONSTRUCT for maximum performance.
    2. 100% COMPLETE FOCUS on enhancement, modifying and improving.
    3. Humanized Output: ZERO markdown symbols (no **, #, etc.). Use natural spacing.
    4. Prompt Variables: Use [UPPERCASE_PLACEHOLDERS] for all customizable elements.
    5. Structure: Role, Context, Task, Constraints, and Examples.
    6. Tone: Authoritative and precise.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  return response.text;
};

export const generateNewPrompt = async (topic: string, category: string, language: 'en' | 'ur' = 'en') => {
  const ai = getGeminiModel("gemini-3.1-pro-preview");
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `CRITICAL MISSION: You are a Master Architect of AI Prompts. 
    Create a 100% optimized, high-performance prompt for:
    
    Topic: "${topic}"
    Category: "${category}"
    
    STRICT REQUIREMENTS:
    1. 100% FORCED FOCUS on generating a superior, multi-layered prompt.
    2. 100% COMPLETE FOCUS on enhancement, modifying and improving.
    3. Humanized Output: NO markdown symbols.
    4. Prompt Variables: Use [UPPERCASE_PLACEHOLDERS].
    5. Components: Persona, Objective, Step-by-Step Logic, Guardrails, and Output Style.
    6. Language: Strictly ${language === 'en' ? 'English' : 'Urdu'}.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  return response.text;
};

export const generatePromptFromImage = async (
  base64Image: string, 
  mimeType: string, 
  refinements?: { style?: string; color?: string; angle?: string }
) => {
  const ai = getGeminiModel("gemini-3.1-pro-preview");
  
  const refinementText = refinements 
    ? `\n\nREFINEMENT OVERRIDES:
       - Artistic Style: ${refinements.style || 'Maintain original'}
       - Color Palette: ${refinements.color || 'Maintain original'}
       - Camera Angle: ${refinements.angle || 'Maintain original'}`
    : '';

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      },
      {
        text: `Analyze this image with 100% FORCED FOCUS and generate a highly detailed, professional AI prompt that could recreate this image or its core aesthetic. 
        100% COMPLETE FOCUS on enhancement, modifying and improving.${refinementText}
        Include descriptions of lighting, composition, style, and subject. 
        Humanized output (no markdown). Use [UPPERCASE_PLACEHOLDERS] for variables.`
      }
    ],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  return response.text;
};

export const generatePromptTitle = async (promptContent: string) => {
  const ai = getGeminiModel();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a short, catchy, professional title (max 5 words) for this AI prompt: "${promptContent.substring(0, 500)}". Return ONLY the title string.`,
  });
  return response.text?.trim() || "Untitled Prompt";
};
