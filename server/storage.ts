import { db } from "./db";
import {
  users,
  websites,
  deployments,
  analytics,
  type User,
  type InsertUser,
  type Website,
  type InsertWebsite,
  type Deployment,
  type InsertDeployment,
  type Analytics,
  type InsertAnalytics,
  type WebsiteResponse,
  type HostingStatusResponse,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUserByGithubId(githubId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserAccessToken(githubId: string, accessToken: string): Promise<void>;
  
  getUserWebsite(userId: number): Promise<WebsiteResponse | undefined>;
  getWebsiteBySubdomain(subdomain: string): Promise<Website | undefined>;
  createWebsite(website: InsertWebsite): Promise<Website>;
  updateWebsite(id: number, updates: Partial<InsertWebsite>): Promise<Website>;
  getAllWebsites(): Promise<Website[]>;
  
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;
  updateDeployment(id: number, updates: Partial<InsertDeployment>): Promise<Deployment>;
  getWebsiteDeployments(websiteId: number): Promise<Deployment[]>;
  
  getLatestAnalytics(websiteId: number): Promise<Analytics | undefined>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  getWebsiteAnalytics(websiteId: number, limit?: number): Promise<Analytics[]>;
  
  getHostingStatus(): Promise<HostingStatusResponse>;
}

export class DatabaseStorage implements IStorage {
  async getUserByGithubId(githubId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.githubId, githubId));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUserAccessToken(githubId: string, accessToken: string): Promise<void> {
    await db.update(users)
      .set({ accessToken })
      .where(eq(users.githubId, githubId));
  }

  async getUserWebsite(userId: number): Promise<WebsiteResponse | undefined> {
    const [website] = await db.select().from(websites).where(eq(websites.userId, userId));
    
    if (!website) {
      return undefined;
    }

    const latestAnalytics = await this.getLatestAnalytics(website.id);
    
    return {
      ...website,
      analytics: latestAnalytics ? {
        requests: latestAnalytics.requests || 0,
        ping: latestAnalytics.ping || 0,
        visitors: latestAnalytics.visitors || 0,
        uptime: latestAnalytics.uptime || 100,
      } : undefined,
    };
  }

  async getWebsiteBySubdomain(subdomain: string): Promise<Website | undefined> {
    const [website] = await db.select().from(websites).where(eq(websites.subdomain, subdomain));
    return website;
  }

  async createWebsite(website: InsertWebsite): Promise<Website> {
    const [created] = await db.insert(websites).values(website).returning();
    return created;
  }

  async updateWebsite(id: number, updates: Partial<InsertWebsite>): Promise<Website> {
    const [updated] = await db.update(websites)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(websites.id, id))
      .returning();
    return updated;
  }

  async getAllWebsites(): Promise<Website[]> {
    return await db.select().from(websites);
  }

  async createDeployment(deployment: InsertDeployment): Promise<Deployment> {
    const [created] = await db.insert(deployments).values(deployment).returning();
    return created;
  }

  async updateDeployment(id: number, updates: Partial<InsertDeployment>): Promise<Deployment> {
    const [updated] = await db.update(deployments)
      .set(updates)
      .where(eq(deployments.id, id))
      .returning();
    return updated;
  }

  async getWebsiteDeployments(websiteId: number): Promise<Deployment[]> {
    return await db.select()
      .from(deployments)
      .where(eq(deployments.websiteId, websiteId))
      .orderBy(desc(deployments.startedAt));
  }

  async getLatestAnalytics(websiteId: number): Promise<Analytics | undefined> {
    const [latest] = await db.select()
      .from(analytics)
      .where(eq(analytics.websiteId, websiteId))
      .orderBy(desc(analytics.recordedAt))
      .limit(1);
    return latest;
  }

  async createAnalytics(analyticsData: InsertAnalytics): Promise<Analytics> {
    const [created] = await db.insert(analytics).values(analyticsData).returning();
    return created;
  }

  async getWebsiteAnalytics(websiteId: number, limit: number = 10): Promise<Analytics[]> {
    return await db.select()
      .from(analytics)
      .where(eq(analytics.websiteId, websiteId))
      .orderBy(desc(analytics.recordedAt))
      .limit(limit);
  }

  async getHostingStatus(): Promise<HostingStatusResponse> {
    const allWebsites = await this.getAllWebsites();
    const activeWebsites = allWebsites.filter(w => w.status === 'active');
    
    const websitesWithStats = await Promise.all(
      allWebsites.slice(0, 10).map(async (website) => {
        const latestAnalytics = await this.getLatestAnalytics(website.id);
        return {
          subdomain: `${website.subdomain}.runit.qzz.io`,
          uptime: latestAnalytics?.uptime || 100,
          status: website.status,
        };
      })
    );

    return {
      totalWebsites: allWebsites.length,
      activeWebsites: activeWebsites.length,
      websites: websitesWithStats,
    };
  }
}

export const storage = new DatabaseStorage();
