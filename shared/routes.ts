import { z } from 'zod';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.object({
          id: z.number(),
          githubId: z.string(),
          username: z.string(),
          email: z.string().nullable(),
          avatarUrl: z.string().nullable(),
          createdAt: z.string(),
        }).nullable(),
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
  },
  websites: {
    get: {
      method: 'GET' as const,
      path: '/api/websites/my' as const,
      responses: {
        200: z.object({
          id: z.number(),
          userId: z.number(),
          subdomain: z.string(),
          status: z.string(),
          serverIp: z.string().nullable(),
          hasIndexHtml: z.boolean(),
          deployedAt: z.string().nullable(),
          lastDeploymentAt: z.string().nullable(),
          createdAt: z.string(),
          updatedAt: z.string(),
          analytics: z.object({
            requests: z.number(),
            ping: z.number(),
            visitors: z.number(),
            uptime: z.number(),
          }).optional(),
        }).nullable(),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/websites' as const,
      input: z.object({
        subdomain: z.string().min(3).max(63).regex(/^[a-z0-9-]+$/, 'Subdomain must contain only lowercase letters, numbers, and hyphens'),
      }),
      responses: {
        201: z.object({
          id: z.number(),
          userId: z.number(),
          subdomain: z.string(),
          status: z.string(),
          serverIp: z.string().nullable(),
          hasIndexHtml: z.boolean(),
          deployedAt: z.string().nullable(),
          lastDeploymentAt: z.string().nullable(),
          createdAt: z.string(),
          updatedAt: z.string(),
        }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        409: z.object({ message: z.string() }),
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/websites/:id/upload' as const,
      responses: {
        200: z.object({
          success: z.boolean(),
          message: z.string(),
          deploymentId: z.number().optional(),
        }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  hosting: {
    status: {
      method: 'GET' as const,
      path: '/api/hosting/status' as const,
      responses: {
        200: z.object({
          totalWebsites: z.number(),
          activeWebsites: z.number(),
          websites: z.array(z.object({
            subdomain: z.string(),
            uptime: z.number(),
            status: z.string(),
          })),
        }),
      },
    },
  },
  analytics: {
    get: {
      method: 'GET' as const,
      path: '/api/analytics/:websiteId' as const,
      responses: {
        200: z.array(z.object({
          id: z.number(),
          websiteId: z.number(),
          requests: z.number(),
          ping: z.number(),
          visitors: z.number(),
          uptime: z.number(),
          recordedAt: z.string(),
        })),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type CreateWebsiteInput = z.infer<typeof api.websites.create.input>;
export type WebsiteResponse = z.infer<typeof api.websites.get.responses[200]>;
export type HostingStatusResponse = z.infer<typeof api.hosting.status.responses[200]>;
export type AnalyticsResponse = z.infer<typeof api.analytics.get.responses[200]>;
export type CurrentUserResponse = z.infer<typeof api.auth.me.responses[200]>;
