import { Job, PresentationData } from "@shared/schema";
import { nanoid } from "nanoid";

// In-memory storage for simplicity - replace with database in production
class MemoryStorage {
  private jobs: Map<string, Job> = new Map();
  
  async createJob(options: { format: string; minSlides: number; theme: string }): Promise<Job> {
    const job: Job = {
      id: nanoid(),
      status: 'queued',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.jobs.set(job.id, job);
    return job;
  }
  
  async getJob(id: string): Promise<Job | null> {
    return this.jobs.get(id) || null;
  }
  
  async updateJob(id: string, updates: Partial<Job>): Promise<Job | null> {
    const job = this.jobs.get(id);
    if (!job) return null;
    
    const updatedJob = {
      ...job,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }
  
  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
  
  async deleteJob(id: string): Promise<boolean> {
    return this.jobs.delete(id);
  }
}

export const storage = new MemoryStorage();
export type IStorage = MemoryStorage;