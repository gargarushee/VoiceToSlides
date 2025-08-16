import { type User, type InsertUser, type Presentation, type InsertPresentation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getPresentation(id: string): Promise<Presentation | undefined>;
  createPresentation(presentation: InsertPresentation): Promise<Presentation>;
  getUserPresentations(userId: string): Promise<Presentation[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private presentations: Map<string, Presentation>;

  constructor() {
    this.users = new Map();
    this.presentations = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getPresentation(id: string): Promise<Presentation | undefined> {
    return this.presentations.get(id);
  }

  async createPresentation(insertPresentation: InsertPresentation): Promise<Presentation> {
    const id = randomUUID();
    const presentation: Presentation = { 
      ...insertPresentation,
      theme: insertPresentation.theme || "simple",
      subtitle: insertPresentation.subtitle || null,
      id,
      createdAt: new Date()
    };
    this.presentations.set(id, presentation);
    return presentation;
  }

  async getUserPresentations(userId: string): Promise<Presentation[]> {
    return Array.from(this.presentations.values()).filter(
      (presentation) => presentation.id === userId // In a real app, you'd have a userId field
    );
  }
}

export const storage = new MemStorage();
