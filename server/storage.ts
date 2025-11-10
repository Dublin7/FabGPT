import {
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type GeneratedImage,
  type InsertGeneratedImage,
  type CodeExecution,
  type InsertCodeExecution,
  type Memory,
  type InsertMemory,
  conversations,
  messages,
  generatedImages,
  codeExecutions,
  memories,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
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

  // Memories
  createMemory(memory: InsertMemory): Promise<Memory>;
  getMemoriesByConversation(conversationId: string): Promise<Memory[]>;
  getMemory(id: string): Promise<Memory | undefined>;
  updateMemory(id: string, updates: Partial<InsertMemory>): Promise<Memory>;
  deleteMemory(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private generatedImages: Map<string, GeneratedImage>;
  private codeExecutions: Map<string, CodeExecution>;
  private memories: Map<string, Memory>;

  constructor() {
    this.conversations = new Map();
    this.messages = new Map();
    this.generatedImages = new Map();
    this.codeExecutions = new Map();
    this.memories = new Map();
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
    Array.from(this.memories.entries()).forEach(([memId, mem]) => {
      if (mem.conversationId === id) {
        this.memories.delete(memId);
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

  async createMemory(insertMemory: InsertMemory): Promise<Memory> {
    const id = randomUUID();
    const memory: Memory = {
      id,
      conversationId: insertMemory.conversationId,
      content: insertMemory.content,
      context: insertMemory.context || null,
      tags: insertMemory.tags || null,
      importance: insertMemory.importance || "medium",
      messageId: insertMemory.messageId || null,
      createdAt: new Date(),
    };
    this.memories.set(id, memory);
    return memory;
  }

  async getMemoriesByConversation(conversationId: string): Promise<Memory[]> {
    return Array.from(this.memories.values())
      .filter((mem) => mem.conversationId === conversationId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getMemory(id: string): Promise<Memory | undefined> {
    return this.memories.get(id);
  }

  async updateMemory(id: string, updates: Partial<InsertMemory>): Promise<Memory> {
    const memory = this.memories.get(id);
    if (!memory) {
      throw new Error("Memory not found");
    }
    const updatedMemory: Memory = {
      ...memory,
      ...updates,
    };
    this.memories.set(id, updatedMemory);
    return updatedMemory;
  }

  async deleteMemory(id: string): Promise<void> {
    this.memories.delete(id);
  }
}

export class PgStorage implements IStorage {
  private db;

  constructor() {
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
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

  async createMemory(insertMemory: InsertMemory): Promise<Memory> {
    const [memory] = await this.db
      .insert(memories)
      .values(insertMemory)
      .returning();
    return memory;
  }

  async getMemoriesByConversation(conversationId: string): Promise<Memory[]> {
    return await this.db
      .select()
      .from(memories)
      .where(eq(memories.conversationId, conversationId))
      .orderBy(desc(memories.createdAt));
  }

  async getMemory(id: string): Promise<Memory | undefined> {
    const [memory] = await this.db
      .select()
      .from(memories)
      .where(eq(memories.id, id));
    return memory;
  }

  async updateMemory(id: string, updates: Partial<InsertMemory>): Promise<Memory> {
    const [memory] = await this.db
      .update(memories)
      .set(updates)
      .where(eq(memories.id, id))
      .returning();
    if (!memory) {
      throw new Error("Memory not found");
    }
    return memory;
  }

  async deleteMemory(id: string): Promise<void> {
    await this.db.delete(memories).where(eq(memories.id, id));
  }
}

export const storage = new PgStorage();
