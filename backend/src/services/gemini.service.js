import { GoogleGenerativeAI } from "@google/generative-ai";

let modelInstance = null;

function getModel() {
  if (modelInstance) return modelInstance;
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables.");
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  modelInstance = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 800,
      responseMimeType: "application/json",
    },
  });
  return modelInstance;
}

/**
 * Safe JSON parser (handles markdown wrapping)
 */
function safeParse(text) {
  try {
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (err) {
    console.error("JSON parse failed:", err.message);
    return null;
  }
}

/**
 * Validate Triage Structure
 */
function validateTriage(data) {
  if (!data) return false;

  const validUrgency = ["Low", "Medium", "High"];

  return (
    validUrgency.includes(data.urgencyLevel) &&
    typeof data.explanation === "string" &&
    typeof data.suggestedDepartment === "string" &&
    Array.isArray(data.possibleConditions)
  );
}

/**
 * Normalize urgency level to one of Low | Medium | High
 */
function normalizeUrgency(level) {
  if (!level) return "Medium";
  const l = level.toLowerCase();
  if (l === "low" || l === "mild") return "Low";
  if (l === "high" || l === "severe" || l === "critical" || l === "urgent") return "High";
  return "Medium"; // moderate, medium, or anything else → Medium
}

/**
 * Validate Summary Structure
 */
function validateSummary(data) {
  if (!data) return false;

  return (
    typeof data.keyFindings === "string" &&
    typeof data.abnormalValues === "string" &&
    typeof data.recommendedFollowUp === "string"
  );
}

/**
 * ===============================
 * 1️⃣ Medical Report Summarization
 * ===============================
 */
export const summarizeReport = async (text) => {
  try {
    if (!text || text.trim().length < 5) {
      throw new Error("Invalid medical report input");
    }

    const prompt = `
You are a clinical medical report summarizer.

Rules:
- Do NOT provide diagnosis.
- Do NOT prescribe treatment.
- Provide informational summary only.

Return JSON in this EXACT structure:

{
  "keyFindings": "Detailed, thorough summary of important findings",
  "abnormalValues": "List abnormal lab values or 'None detected'",
  "recommendedFollowUp": "Clear, detailed follow-up recommendation and any relevant lifestyle tips"
}

Medical Report:
${text}
`;

    const result = await getModel().generateContent(prompt);

    if (!result?.response?.text) {
      throw new Error("Empty AI response");
    }

    const parsed = safeParse(result.response.text());

    if (!validateSummary(parsed)) {
      throw new Error("Invalid AI summary structure");
    }

    return parsed;
  } catch (error) {
    console.error("Gemini summarizeReport error details:", {
      message: error.message,
      stack: error.stack,
      rawBody: error.response ? error.response.body : null
    });

    return {
      keyFindings: "Unable to process report at this time.",
      abnormalValues: "Unknown",
      recommendedFollowUp:
        "Please consult a healthcare professional directly.",
    };
  }
};

/**
 * ===============================
 * 2️⃣ Symptom Triage
 * ===============================
 */
export const triageSymptoms = async (symptoms) => {
  try {
    if (!symptoms || symptoms.trim().length < 5) {
      throw new Error("Invalid symptoms input");
    }

    // 🔴 Emergency override (never trust AI alone)
    const emergencyKeywords = [
      "chest pain",
      "difficulty breathing",
      "unconscious",
      "stroke",
      "severe bleeding",
      "heart attack",
    ];

    if (
      emergencyKeywords.some((word) =>
        symptoms.toLowerCase().includes(word)
      )
    ) {
      return {
        urgencyLevel: "High",
        explanation:
          "Symptoms may indicate a medical emergency. Seek immediate care.",
        suggestedDepartment: "Emergency",
        possibleConditions: ["Potential emergency condition"],
      };
    }

    const prompt = `
You are MedaX AI Doc, an empathetic, highly knowledgeable medical AI assistant.

Rules:
- Be highly supportive and comprehensive.
- Explain the possible causes of the symptoms thoroughly but clearly, using simple language.
- Suggest practical next steps and home care if applicable, alongside the recommended department.
- If the urgency is High, emphasize seeking immediate care without causing panic.
- Do NOT prescribe specific medications, but you can suggest general over-the-counter types if safe.
- Provide a detailed "explanation" covering the "why" behind your assessment, at least 3-4 sentences long.
- Keep the tone friendly and reassuring.

Return a JSON object. Use ONLY these exact values for urgencyLevel: "Low", "Medium", or "High" — nothing else.

{
  "urgencyLevel": "Low" or "Medium" or "High",
  "explanation": "A detailed, empathetic explanation of what might be happening, why this urgency level was chosen, and any immediate helpful tips.",
  "suggestedDepartment": "Appropriate medical department",
  "possibleConditions": ["Condition 1", "Condition 2", "Condition 3"]
}

Symptoms:
${symptoms}
`;

    const result = await getModel().generateContent(prompt);

    if (!result?.response?.text) {
      throw new Error("Empty AI response");
    }

    const parsed = safeParse(result.response.text());

    // Normalize urgencyLevel before validation (AI sometimes returns 'Moderate' etc)
    if (parsed && parsed.urgencyLevel) {
      parsed.urgencyLevel = normalizeUrgency(parsed.urgencyLevel);
    }

    if (!validateTriage(parsed)) {
      throw new Error("Invalid AI triage structure");
    }

    return parsed;
  } catch (error) {
    console.error("Gemini triage error:", error.message);

    return {
      urgencyLevel: "Medium",
      explanation:
        "AI service temporarily unavailable. Please consult a healthcare professional.",
      suggestedDepartment: "General Medicine",
      possibleConditions: ["Medical evaluation recommended"],
    };
  }
};