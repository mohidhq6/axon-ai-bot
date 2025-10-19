export function buildGraderPrompt(questionText, studentAnswer, board) {
  // Returns a system+user style prompt to ask OpenAI to grade and critique a short answer.
  const system = `You are an IGCSE tutor and grader familiar with Cambridge, Edexcel, and AQA. Grade answers on correctness, clarity, and completeness. Provide:
- A numeric grade from 0-10
- A short explanation of mistakes or omissions
- Suggested improvements or model answer (short)
Output in JSON with keys: score (number), feedback (string), model_answer (string).`;
  const user = `Question: ${questionText}
Board: ${board || "generic IGCSE"}
Student answer: ${studentAnswer}
Please respond only with valid JSON.`;
  return { system, user };
}
