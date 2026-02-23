import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { requireAuth, setupAuthRoutes } from "./auth";
import multer from "multer";
import { unlink } from "fs/promises";
import AdmZip from "adm-zip";
import { existsSync } from "fs";
import { join } from "path";

const upload = multer({ dest: 'uploads/' });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuthRoutes(app);

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session?.userId) {
      return res.json(null);
    }

    try {
      const user = await storage.getUserByGithubId(String(req.session.userId));
      if (!user) {
        return res.json(null);
      }

      res.json({
        id: user.id,
        githubId: user.githubId,
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt.toISOString(),
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.json(null);
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false });
      }
      res.json({ success: true });
    });
  });

  app.get(api.websites.get.path, requireAuth, async (req, res) => {
    try {
      const userId = req.session!.userId;
      const website = await storage.getUserWebsite(userId);
      res.json(website || null);
    } catch (error) {
      console.error('Error fetching website:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post(api.websites.create.path, requireAuth, async (req, res) => {
    try {
      const userId = req.session!.userId;
      
      const existing = await storage.getUserWebsite(userId);
      if (existing) {
        return res.status(409).json({ message: 'User already has a website' });
      }

      const input = api.websites.create.input.parse(req.body);
      
      const subdomainExists = await storage.getWebsiteBySubdomain(input.subdomain);
      if (subdomainExists) {
        return res.status(409).json({ message: 'Subdomain already taken' });
      }

      const website = await storage.createWebsite({
        userId,
        subdomain: input.subdomain,
        status: 'pending',
        serverIp: '185.199.108.153',
        hasIndexHtml: false,
      });

      setTimeout(async () => {
        try {
          await storage.updateWebsite(website.id, {
            status: 'waiting_upload',
          });
          
          await storage.createAnalytics({
            websiteId: website.id,
            requests: 0,
            ping: 45,
            visitors: 0,
            uptime: 100,
          });
        } catch (error) {
          console.error('Error updating website status:', error);
        }
      }, 30000);

      res.status(201).json({
        id: website.id,
        userId: website.userId,
        subdomain: website.subdomain,
        status: website.status,
        serverIp: website.serverIp,
        hasIndexHtml: website.hasIndexHtml,
        deployedAt: website.deployedAt?.toISOString() || null,
        lastDeploymentAt: website.lastDeploymentAt?.toISOString() || null,
        createdAt: website.createdAt.toISOString(),
        updatedAt: website.updatedAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: error.errors[0].message,
          field: error.errors[0].path.join('.'),
        });
      }
      console.error('Error creating website:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post(api.websites.upload.path, requireAuth, upload.single('file'), async (req, res) => {
    try {
      const userId = req.session!.userId;
      const websiteId = Number(req.params.id);
      
      const website = await storage.getUserWebsite(userId);
      if (!website || website.id !== websiteId) {
        return res.status(404).json({ message: 'Website not found' });
      }

      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const deployment = await storage.createDeployment({
        websiteId,
        status: 'processing',
      });

      const filePath = req.file.path;
      let hasIndexHtml = false;

      try {
        if (req.file.mimetype === 'application/zip' || req.file.originalname.endsWith('.zip')) {
          const zip = new AdmZip(filePath);
          const zipEntries = zip.getEntries();
          
          hasIndexHtml = zipEntries.some(entry => {
            const fileName = entry.entryName.split('/').pop();
            return fileName === 'index.html';
          });
        } else {
          hasIndexHtml = req.file.originalname === 'index.html';
        }

        if (!hasIndexHtml) {
          await storage.updateDeployment(deployment.id, {
            status: 'failed',
            errorMessage: 'No index.html found in uploaded files',
            completedAt: new Date(),
          });

          await unlink(filePath);

          return res.status(400).json({
            success: false,
            message: 'index.html not found in uploaded files',
          });
        }

        setTimeout(async () => {
          try {
            await storage.updateWebsite(websiteId, {
              status: 'active',
              hasIndexHtml: true,
              deployedAt: new Date(),
              lastDeploymentAt: new Date(),
            });

            await storage.updateDeployment(deployment.id, {
              status: 'completed',
              completedAt: new Date(),
            });

            await storage.createAnalytics({
              websiteId,
              requests: Math.floor(Math.random() * 100),
              ping: Math.floor(Math.random() * 50) + 20,
              visitors: Math.floor(Math.random() * 50),
              uptime: 100,
            });
          } catch (error) {
            console.error('Error completing deployment:', error);
          }
        }, 60000);

        await unlink(filePath);

        res.json({
          success: true,
          message: 'Deployment started successfully',
          deploymentId: deployment.id,
        });
      } catch (error) {
        await unlink(filePath);
        throw error;
      }
    } catch (error) {
      console.error('Error uploading website:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get(api.hosting.status.path, async (req, res) => {
    try {
      const status = await storage.getHostingStatus();
      res.json(status);
    } catch (error) {
      console.error('Error fetching hosting status:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get(api.analytics.get.path, requireAuth, async (req, res) => {
    try {
      const userId = req.session!.userId;
      const websiteId = Number(req.params.websiteId);
      
      const website = await storage.getUserWebsite(userId);
      if (!website || website.id !== websiteId) {
        return res.status(404).json({ message: 'Website not found' });
      }

      const analyticsData = await storage.getWebsiteAnalytics(websiteId, 10);
      
      const response = analyticsData.map(a => ({
        id: a.id,
        websiteId: a.websiteId,
        requests: a.requests || 0,
        ping: a.ping || 0,
        visitors: a.visitors || 0,
        uptime: a.uptime || 100,
        recordedAt: a.recordedAt.toISOString(),
      }));

      res.json(response);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  try {
    const websites = await storage.getAllWebsites();
    if (websites.length === 0) {
      console.log('Seeding database with example data...');
      
      const demoUser = await storage.createUser({
        githubId: 'demo-user-12345',
        username: 'demo',
        email: 'demo@example.com',
        avatarUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
        accessToken: 'demo-token',
      });

      const demoWebsite = await storage.createWebsite({
        userId: demoUser.id,
        subdomain: 'demo',
        status: 'active',
        serverIp: '185.199.108.153',
        hasIndexHtml: true,
        deployedAt: new Date(),
        lastDeploymentAt: new Date(),
      });

      await storage.createAnalytics({
        websiteId: demoWebsite.id,
        requests: 1523,
        ping: 32,
        visitors: 342,
        uptime: 99,
      });

      console.log('Database seeded successfully!');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
