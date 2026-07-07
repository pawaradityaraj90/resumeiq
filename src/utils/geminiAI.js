import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error("⚠️ VITE_GEMINI_API_KEY is missing in .env file!");
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-flash-latest",
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 4096,
  },
});

export async function askGemini(prompt) {
  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (e) {
    console.error("Gemini Error:", e);
    throw new Error(e.message || "AI service unavailable");
  }
}

export async function askGeminiJSON(prompt) {
  const fullPrompt =
    prompt +
    "\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences, no extra text before or after. Just pure JSON.";

  let text = "";
  try {
    text = await askGemini(fullPrompt);
    console.log("Raw AI response:", text);

    // Clean the response
    let cleaned = text.trim();

    // Remove markdown code fences
    cleaned = cleaned.replace(/```json\s*/gi, "");
    cleaned = cleaned.replace(/```\s*/g, "");

    // Extract JSON from response (find first { and last })
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace !== -1 && lastBrace !== -1) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch (err) {
    console.error("JSON Parse Error:", err);
    console.error("Failed text:", text);
    throw new Error("AI returned invalid JSON. Please try again.");
  }
}

// === Feature Functions ===

export const analyzeResume = (text) =>
  askGeminiJSON(`Analyze this resume and return a JSON object with these exact keys:
{
  "summary": "2-3 line professional summary string",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "missingSections": ["missing 1", "missing 2"],
  "contentQuality": "score out of 10 with explanation as string",
  "grammar": "grammar analysis as string",
  "writingStyle": "style analysis as string",
  "actionVerbs": ["verb1", "verb2", "verb3"]
}

Resume content:
${text}`);

export const atsCheck = (text) =>
  askGeminiJSON(`Perform a detailed ATS (Applicant Tracking System) analysis on this resume. Return a JSON object with these exact keys:
{
  "overallScore": 75,
  "formattingScore": 80,
  "keywordScore": 70,
  "readabilityScore": 85,
  "sectionCompletenessScore": 75,
  "report": "detailed ATS report as string",
  "issues": ["issue 1", "issue 2"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}

All scores must be numbers between 0 and 100.

Resume:
${text}`);

export const matchJobDescription = (resume, jd) =>
  askGeminiJSON(`Compare this resume with the job description. Return JSON:
{
  "matchPercentage": 75,
  "extractedKeywords": ["keyword1", "keyword2"],
  "matchingKeywords": ["match1", "match2"],
  "missingKeywords": ["missing1", "missing2"],
  "suggestedKeywords": ["suggested1", "suggested2"]
}

Resume:
${resume}

Job Description:
${jd}`);

export const improveResume = (resume) =>
  askGeminiJSON(`Improve this resume. Return JSON:
{
  "improvedSummary": "improved summary text",
  "improvedExperience": "improved experience text",
  "improvedProjects": "improved projects text",
  "improvedSkills": "improved skills text",
  "rewrittenBullets": ["bullet 1", "bullet 2"],
  "achievementBullets": ["achievement 1", "achievement 2"]
}

Resume:
${resume}`);

export const generateCoverLetter = (resume, company, role, jd) =>
  askGemini(`Write a professional, personalized cover letter.
Company: ${company}
Role: ${role}
Job Description: ${jd}
Resume: ${resume}

Make it engaging, specific, and under 350 words. Return only the cover letter text, no extra commentary.`);

export const careerRecommendations = (resume) =>
  askGeminiJSON(`Suggest careers based on this resume. Return JSON:
{
  "bestRoles": [
    {"role": "Software Engineer", "fitScore": 85, "reason": "explanation"}
  ],
  "industries": ["Tech", "Finance"],
  "salaryRanges": [
    {"role": "Software Engineer", "range": "$60k-$90k"}
  ],
  "careerSuggestions": ["suggestion 1", "suggestion 2"]
}

Resume:
${resume}`);

export const skillGapAnalysis = (resume, targetRole) =>
  askGeminiJSON(`Analyze skill gaps for the target role: "${targetRole}". Return JSON:
{
  "missingTechnical": ["skill 1", "skill 2"],
  "missingSoft": ["skill 1", "skill 2"],
  "missingCertifications": ["cert 1"],
  "missingTools": ["tool 1"],
  "prioritySkills": ["priority 1", "priority 2"]
}

Resume:
${resume}`);

export const learningRoadmap = (skills, targetRole) =>
  askGeminiJSON(`Create a personalized weekly learning roadmap. Return JSON:
{
  "weeks": [
    {"week": 1, "topic": "topic name", "technologies": ["tech1"], "projects": ["project1"], "hours": 10}
  ],
  "estimatedCompletion": "8 weeks",
  "learningOrder": ["step 1", "step 2"]
}

Target Role: ${targetRole}
Skills to Learn: ${skills}`);

export const interviewQuestions = (resume, jd) =>
  askGeminiJSON(`Generate interview questions. Return JSON:
{
  "hr": [
    {"question": "Tell me about yourself", "answer": "sample answer", "difficulty": "Easy"}
  ],
  "technical": [
    {"question": "tech question", "answer": "answer", "difficulty": "Medium"}
  ],
  "resumeBased": [
    {"question": "resume question", "answer": "answer", "difficulty": "Easy"}
  ],
  "jobBased": [
    {"question": "job question", "answer": "answer", "difficulty": "Hard"}
  ]
}

Resume: ${resume}
Job Description: ${jd}`);

export const parseResumeAI = (text) =>
  askGeminiJSON(`Extract structured information from this resume. Return JSON:
{
  "name": "person name",
  "email": "email address",
  "phone": "phone number",
  "skills": ["skill 1", "skill 2"],
  "education": ["education 1", "education 2"],
  "experience": ["experience 1", "experience 2"],
  "projects": ["project 1", "project 2"],
  "certifications": ["cert 1"]
}

Resume text:
${text}`);

export const chatAboutResume = (resume, question) =>
  askGemini(`You are a helpful resume assistant. 
Resume:
${resume}

User question: ${question}

Answer concisely and helpfully.`);

export const compareResumes = (r1, r2, jd) =>
  askGeminiJSON(`Compare two resumes for the same job. Return JSON:
{
  "resume1Score": 75,
  "resume2Score": 80,
  "winner": "2",
  "comparison": "detailed comparison string",
  "resume1Pros": ["pro 1", "pro 2"],
  "resume2Pros": ["pro 1", "pro 2"]
}

Resume 1:
${r1}

Resume 2:
${r2}

Job Description:
${jd}`);

export const optimizeForJob = (resume, jd) =>
  askGemini(`Rewrite this resume optimized for the job description below. Keep all real information accurate. Only enhance wording, add relevant keywords, and improve impact. Return only the optimized resume text.

Resume:
${resume}

Job Description:
${jd}`);