import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { WebClient } from "@slack/web-api";
import { createEventAdapter } from "@slack/events-api";
import OpenAI from "openai";
import { buildGraderPrompt } from "./utils/graderPrompt.js";

dotenv.config();
const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

const port = process.env.PORT || 3000;
const slackSigningSecret = process.env.SLACK_SIGNING_SECRET;
const slackEvents = createEventAdapter(slackSigningSecret);
const slackToken = process.env.SLACK_BOT_TOKEN;
const slackClient = new WebClient(slackToken);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Mount Slack Events adapter to receive events at /slack/events
app.use("/slack/events", slackEvents.requestListener());

// Basic app_mention handler
slackEvents.on("app_mention", async (event) => {
  try {
    const text = (event.text || "").replace(/<@[^>]*>/, "").trim();
    const channel = event.channel;

    // Basic system prompt tailored for Axon Learning
    const messages = [
      {
        role: "system",
        content:
          "You are Axon Assistant — an IGCSE tutor for Physics, Chemistry, Biology, Maths, and English (Edexcel / Cambridge / AQA). Be concise, explain steps, and encourage learning. When a user asks for an exam-style answer, provide hints first and offer to show the full solution only if asked.",
      },
      { role: "user", content: text },
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages,
      max_tokens: 800,
    });

    const reply = response.choices[0].message.content;
    await slackClient.chat.postMessage({ channel, text: reply });
  } catch (err) {
    console.error("app_mention error:", err);
  }
});

// Slash command endpoint (for /explain, /quiz, /check)
app.post("/slack/commands", async (req, res) => {
  try {
    const { command, text, user_id, channel_id } = req.body;

    if (command === "/explain") {
      // Use OpenAI to explain the topic
      const messages = [
        { role: "system", content: "You are a helpful IGCSE tutor. Keep explanations clear and syllabus-aligned." },
        { role: "user", content: `Explain: ${text}` },
      ];
      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages,
        max_tokens: 700,
      });
      const reply = completion.choices[0].message.content;
      return res.json({ response_type: "in_channel", text: reply });
    }

    if (command === "/quiz") {
      const messages = [
        { role: "system", content: "You are an IGCSE tutor that generates short quizzes." },
        { role: "user", content: `Create a 5-question short quiz on: ${text}. Output numbered questions only.` },
      ];
      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages,
        max_tokens: 700,
      });
      const reply = completion.choices[0].message.content;
      return res.json({ response_type: "in_channel", text: reply });
    }

    if (command === "/check") {
      // Expect text to contain the question and student answer separated with ";;"
      // Example: /check What is photosynthesis? ;; It is...
      const parts = text.split(";;").map(s => s.trim());
      const questionText = parts[0] || "";
      const studentAnswer = parts[1] || "";
      const board = parts[2] || "Generic IGCSE";

      const { system, user } = buildGraderPrompt(questionText, studentAnswer, board);

      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: 400,
      });

      const content = completion.choices[0].message.content;
      // Try to parse JSON
      let parsed = null;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        // If parsing fails, return raw content
        return res.json({ response_type: "ephemeral", text: "Grader error — invalid response from model:\n" + content });
      }
      const out = `Score: ${parsed.score}/10\nFeedback: ${parsed.feedback}\nModel answer: ${parsed.model_answer}`;
      return res.json({ response_type: "in_channel", text: out });
    }

    return res.json({ response_type: "ephemeral", text: "Unknown command." });
  } catch (err) {
    console.error("slash command error:", err);
    return res.json({ response_type: "ephemeral", text: "An error occurred." });
  }
});

// Health check
app.get("/", (req, res) => res.send("Axon Assistant is running."));

app.listen(port, () => console.log(`Axon Assistant listening on ${port}`));
