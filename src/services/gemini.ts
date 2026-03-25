import { GoogleGenAI, Type } from "@google/genai";
import { RoadmapStep } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeSkillGap(
  currentSkills: string[],
  targetRole: string,
  experienceLevel: string
) {
  const model = "gemini-3-flash-preview";
  const prompt = `
    Act as a senior career counselor and technical interviewer.
    Analyze the skill gap for a ${targetRole} at ${experienceLevel} level.
    Current skills: ${currentSkills.join(", ")}.

    Provide a detailed analysis in JSON format:
    - missingSkills: Skills required for the role but missing from the current list.
    - weakSkills: Skills that might need more depth based on the role.
    - strongSkills: Skills that are well-aligned with the role.
    - roadmap: A step-by-step learning path (array of objects).
      - title: Step title.
      - description: What to learn.
      - topics: List of specific sub-topics.
      - estimatedTime: Time to complete this step (e.g., "2 weeks").
      - priority: "High", "Medium", or "Low".
      - resources: Recommended free resources (YouTube, courses, docs).
        - type: "YouTube", "Course", or "Documentation".
        - title: Resource name.
        - url: Link (use placeholders if real ones aren't known, but try to be specific).
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          weakSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          strongSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                estimatedTime: { type: Type.STRING },
                priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING, enum: ["YouTube", "Course", "Documentation"] },
                      title: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: ["type", "title", "url"],
                  },
                },
              },
              required: ["title", "description", "topics", "estimatedTime", "priority", "resources"],
            },
          },
        },
        required: ["missingSkills", "weakSkills", "strongSkills", "roadmap"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function analyzeResume(resumeText: string, targetRole: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `
    Analyze the following resume text for a ${targetRole} role.
    Resume Text: ${resumeText}

    Extract:
    - detectedSkills: List of skills found in the resume.
    - matchScore: Percentage (0-100) of how well the resume matches the role.
    - suggestions: 3-5 actionable tips to improve the resume for this role.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          detectedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          matchScore: { type: Type.NUMBER },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["detectedSkills", "matchScore", "suggestions"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
