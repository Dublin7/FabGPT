import {
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type GeneratedImage,
  type InsertGeneratedImage,
  type CodeExecution,
  type InsertCodeExecution,
  conversations,
  messages,
  generatedImages,
  codeExecutions,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Conversations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(id: string): Promise<Conversation | undefined>;
  listConversations(): Promise<Conversation[]>;
  deleteConversation(id: string): Promise<void>;

  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;

  // Generated Images
  createGeneratedImage(image: InsertGeneratedImage): Promise<GeneratedImage>;
  getGeneratedImages(conversationId?: string): Promise<GeneratedImage[]>;

  // Code Executions
  createCodeExecution(execution: InsertCodeExecution): Promise<CodeExecution>;
  getCodeExecutions(conversationId?: string): Promise<CodeExecution[]>;
}

export class MemStorage implements IStorage {
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private generatedImages: Map<string, GeneratedImage>;
  private codeExecutions: Map<string, CodeExecution>;

  constructor() {
    this.conversations = new Map();
    this.messages = new Map();
    this.generatedImages = new Map();
    this.codeExecutions = new Map();
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      id,
      title: insertConversation.title,
      mode: insertConversation.mode || "chat",
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async listConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async deleteConversation(id: string): Promise<void> {
    this.conversations.delete(id);
    Array.from(this.messages.entries()).forEach(([msgId, msg]) => {
      if (msg.conversationId === id) {
        this.messages.delete(msgId);
      }
    });
    Array.from(this.generatedImages.entries()).forEach(([imgId, img]) => {
      if (img.conversationId === id) {
        this.generatedImages.delete(imgId);
      }
    });
    Array.from(this.codeExecutions.entries()).forEach(([execId, exec]) => {
      if (exec.conversationId === id) {
        this.codeExecutions.delete(execId);
      }
    });
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      id,
      conversationId: insertMessage.conversationId,
      role: insertMessage.role,
      content: insertMessage.content,
      type: insertMessage.type || "text",
      metadata: insertMessage.metadata || null,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((msg) => msg.conversationId === conversationId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createGeneratedImage(insertImage: InsertGeneratedImage): Promise<GeneratedImage> {
    const id = randomUUID();
    const image: GeneratedImage = {
      id,
      conversationId: insertImage.conversationId || null,
      prompt: insertImage.prompt,
      imageUrl: insertImage.imageUrl,
      model: insertImage.model || "gpt-image-1",
      createdAt: new Date(),
    };
    this.generatedImages.set(id, image);
    return image;
  }

  async getGeneratedImages(conversationId?: string): Promise<GeneratedImage[]> {
    const images = Array.from(this.generatedImages.values());
    if (conversationId) {
      return images
        .filter((img) => img.conversationId === conversationId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    return images.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createCodeExecution(insertExecution: InsertCodeExecution): Promise<CodeExecution> {
    const id = randomUUID();
    const execution: CodeExecution = {
      id,
      conversationId: insertExecution.conversationId || null,
      code: insertExecution.code,
      language: insertExecution.language || "javascript",
      output: insertExecution.output || null,
      createdAt: new Date(),
    };
    this.codeExecutions.set(id, execution);
    return execution;
  }

  async getCodeExecutions(conversationId?: string): Promise<CodeExecution[]> {
    const executions = Array.from(this.codeExecutions.values());
    if (conversationId) {
      return executions
        .filter((exec) => exec.conversationId === conversationId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    return executions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}

export class PgStorage implements IStorage {
  private db;

  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(pool);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const [conversation] = await this.db
      .insert(conversations)
      .values(insertConversation)
      .returning();
    return conversation;
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await this.db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    return conversation;
  }

  async listConversations(): Promise<Conversation[]> {
    return await this.db
      .select()
      .from(conversations)
      .orderBy(desc(conversations.createdAt));
  }

  async deleteConversation(id: string): Promise<void> {
    await this.db.delete(conversations).where(eq(conversations.id, id));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await this.db
      .insert(messages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createGeneratedImage(insertImage: InsertGeneratedImage): Promise<GeneratedImage> {
    const [image] = await this.db
      .insert(generatedImages)
      .values(insertImage)
      .returning();
    return image;
  }

  async getGeneratedImages(conversationId?: string): Promise<GeneratedImage[]> {
    if (conversationId) {
      return await this.db
        .select()
        .from(generatedImages)
        .where(eq(generatedImages.conversationId, conversationId))
        .orderBy(desc(generatedImages.createdAt));
    }
    return await this.db
      .select()
      .from(generatedImages)
      .orderBy(desc(generatedImages.createdAt));
  }

  async createCodeExecution(insertExecution: InsertCodeExecution): Promise<CodeExecution> {
    const [execution] = await this.db
      .insert(codeExecutions)
      .values(insertExecution)
      .returning();
    return execution;
  }

  async getCodeExecutions(conversationId?: string): Promise<CodeExecution[]> {
    if (conversationId) {
      return await this.db
        .select()
        .from(codeExecutions)
        .where(eq(codeExecutions.conversationId, conversationId))
        .orderBy(desc(codeExecutions.createdAt));
    }
    return await this.db
      .select()
      .from(codeExecutions)
      .orderBy(desc(codeExecutions.createdAt));
  }
}

export const storage = new PgStorage();
