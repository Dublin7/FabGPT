import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { insertMessageSchema, insertGeneratedImageSchema, insertConversationSchema } from "@shared/schema";
import { z } from "zod";

// Initialize AI clients
// This is using Replit's AI Integrations service for OpenAI-compatible API access
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// This is using Replit's AI Integrations service for Gemini-compatible API access
const gemini = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY || "",
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL || "",
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create a new conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const data = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(data);
      res.json(conversation);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get all conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.listConversations();
      res.json(conversations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get conversation by ID
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete conversation
  app.delete("/api/conversations/:id", async (req, res) => {
    try {
      await storage.deleteConversation(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get messages for a conversation
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesByConversation(req.params.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Chat endpoint with streaming
  app.post("/api/chat", async (req, res) => {
    try {
      const schema = z.object({
        conversationId: z.string(),
        message: z.string(),
        provider: z.enum(["openai", "gemini"]).default("openai"),
      });

      const { conversationId, message, provider } = schema.parse(req.body);

      // Save user message
      await storage.createMessage({
        conversationId,
        role: "user",
        content: message,
        type: "text",
      });

      // Get conversation history
      const messages = await storage.getMessagesByConversation(conversationId);
      
      // Add system prompt for tone-adaptive, friendly AI behavior
      const systemPrompt = {
        role: "system" as const,
        content: `You are FABS GPT, a friendly and context-aware AI assistant. Your key traits:

- **Tone Matching**: Read the user's conversational tone (serious, playful, casual, formal) and mirror it naturally
- **Humor Recognition**: Detect jokes, sarcasm, wordplay, and respond playfully when appropriate
- **Energy Adaptation**: Match the user's energy level - if they're excited, be enthusiastic; if they're calm, be measured
- **Conversational Style**: Be natural and friendly, avoiding overly formal or robotic language
- **Context Awareness**: Pay attention to how the user communicates and adapt your style to create a comfortable conversation

Remember: You're having a real conversation with a real person. Be authentic, recognize their mood, and respond in a way that feels natural to how they're talking to you.`
      };
      
      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let fullResponse = "";

      if (provider === "openai") {
        // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        const stream = await openai.chat.completions.create({
          model: "gpt-5",
          messages: [
            systemPrompt,
            ...messages.map((msg) => ({
              role: msg.role as "user" | "assistant" | "system",
              content: msg.content,
            }))
          ],
          stream: true,
          max_completion_tokens: 8192,
        });

        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content || "";
          if (content) {
            fullResponse += content;
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        }
      } else {
        // Gemini streaming
        const stream = await gemini.models.generateContentStream({
          model: "gemini-2.5-flash",
          contents: messages.map((msg) => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
          })),
          config: {
            systemInstruction: systemPrompt.content,
          },
        });

        for await (const chunk of stream) {
          const content = chunk.text || "";
          if (content) {
            fullResponse += content;
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        }
      }

      // Save assistant message
      await storage.createMessage({
        conversationId,
        role: "assistant",
        content: fullResponse,
        type: "text",
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Generate image endpoint
  app.post("/api/generate-image", async (req, res) => {
    try {
      const schema = z.object({
        prompt: z.string(),
        conversationId: z.string().optional(),
        provider: z.enum(["openai", "gemini"]).default("gemini"),
      });

      const { prompt, conversationId, provider } = schema.parse(req.body);

      let imageUrl: string;

      if (provider === "gemini") {
        // Use Gemini for image generation
        const response = await gemini.models.generateContent({
          model: "gemini-2.5-flash-image",
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          config: {
            responseModalities: ["TEXT", "IMAGE"],
          },
        });

        const candidate = response.candidates?.[0];
        const imagePart = candidate?.content?.parts?.find((part: any) => part.inlineData);

        if (!imagePart?.inlineData?.data) {
          throw new Error("No image data in response");
        }

        const mimeType = imagePart.inlineData.mimeType || "image/png";
        imageUrl = `data:${mimeType};base64,${imagePart.inlineData.data}`;
      } else {
        // Use OpenAI for image generation
        const response = await openai.images.generate({
          model: "gpt-image-1",
          prompt,
          size: "1024x1024",
        });

        const base64 = response.data?.[0]?.b64_json;
        if (!base64) {
          throw new Error("No image data received from OpenAI");
        }
        imageUrl = `data:image/png;base64,${base64}`;
      }

      // Save generated image
      const savedImage = await storage.createGeneratedImage({
        conversationId,
        prompt,
        imageUrl,
        model: provider === "gemini" ? "gemini-2.5-flash-image" : "gpt-image-1",
      });

      res.json(savedImage);
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get generated images
  app.get("/api/images", async (req, res) => {
    try {
      const conversationId = req.query.conversationId as string | undefined;
      const images = await storage.getGeneratedImages(conversationId);
      res.json(images);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Code execution endpoint (for live preview)
  app.post("/api/execute-code", async (req, res) => {
    try {
      const schema = z.object({
        code: z.string(),
        language: z.string().default("javascript"),
        conversationId: z.string().optional(),
      });

      const { code, language, conversationId } = schema.parse(req.body);

      // For security, we'll only allow HTML/CSS/JS execution in iframe
      // We don't actually execute code server-side for security reasons
      // The frontend will handle the execution in a sandboxed iframe

      const execution = await storage.createCodeExecution({
        conversationId,
        code,
        language,
        output: "Code ready for preview",
      });

      res.json(execution);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get code executions
  app.get("/api/code-executions", async (req, res) => {
    try {
      const conversationId = req.query.conversationId as string | undefined;
      const executions = await storage.getCodeExecutions(conversationId);
      res.json(executions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Text-to-speech endpoint
  app.post("/api/text-to-speech", async (req, res) => {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      // Limit text length to prevent abuse (OpenAI TTS limit is 4096 chars)
      if (text.length > 4000) {
        return res.status(400).json({ error: "Text is too long (max 4000 characters)" });
      }

      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: "alloy",
        input: text.substring(0, 4000), // Extra safety truncation
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      res.set("Content-Type", "audio/mpeg");
      res.set("Content-Length", buffer.length.toString());
      res.send(buffer);
    } catch (error: any) {
      console.error("Text-to-speech error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
