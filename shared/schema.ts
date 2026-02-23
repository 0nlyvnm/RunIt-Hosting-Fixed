import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  githubId: varchar("github_id", { length: 255 }).notNull().unique(),
  username: text("username").notNull(),
  email: text("email"),
  avatarUrl: text("avatar_url"),
  accessToken: text("access_token"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const websites = pgTable("websites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  subdomain: varchar("subdomain", { length: 255 }).notNull().unique(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  serverIp: text("server_ip"),
  hasIndexHtml: boolean("has_index_html").default(false),
  deployedAt: timestamp("deployed_at"),
  lastDeploymentAt: timestamp("last_deployment_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const deployments = pgTable("deployments", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull().references(() => websites.id, { onDelete: 'cascade' }),
  status: varchar("status", { length: 50 }).notNull().default("processing"),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const analytics = pgTable("analytics", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull().references(() => websites.id, { onDelete: 'cascade' }),
  requests: integer("requests").default(0),
  ping: integer("ping").default(0),
  visitors: integer("visitors").default(0),
  uptime: integer("uptime").default(100),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  website: one(websites, {
    fields: [users.id],
    references: [websites.userId],
  }),
}));

export const websitesRelations = relations(websites, ({ one, many }) => ({
  user: one(users, {
    fields: [websites.userId],
    references: [users.id],
  }),
  deployments: many(deployments),
  analytics: many(analytics),
}));

export const deploymentsRelations = relations(deployments, ({ one }) => ({
  website: one(websites, {
    fields: [deployments.websiteId],
    references: [websites.id],
  }),
}));

export const analyticsRelations = relations(analytics, ({ one }) => ({
  website: one(websites, {
    fields: [analytics.websiteId],
    references: [websites.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertWebsiteSchema = createInsertSchema(websites).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDeploymentSchema = createInsertSchema(deployments).omit({ id: true, startedAt: true });
export const insertAnalyticsSchema = createInsertSchema(analytics).omit({ id: true, recordedAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UserResponse = User;

export type Website = typeof websites.$inferSelect;
export type InsertWebsite = z.infer<typeof insertWebsiteSchema>;
export type WebsiteResponse = Website & {
  analytics?: {
    requests: number;
    ping: number;
    visitors: number;
    uptime: number;
  };
};

export type Deployment = typeof deployments.$inferSelect;
export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type DeploymentResponse = Deployment;

export type Analytics = typeof analytics.$inferSelect;
export type AnalyticsResponse = Analytics;

export type CreateWebsiteRequest = {
  subdomain: string;
};

export type UpdateWebsiteRequest = Partial<InsertWebsite>;

export type UploadWebsiteRequest = {
  websiteId: number;
};

export type HostingStatusResponse = {
  totalWebsites: number;
  activeWebsites: number;
  websites: Array<{
    subdomain: string;
    uptime: number;
    status: string;
  }>;
};

export type CurrentUserResponse = User | null;
