import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateWebsiteInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useMyWebsite() {
  return useQuery({
    queryKey: [api.websites.get.path],
    queryFn: async () => {
      const res = await fetch(api.websites.get.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (res.status === 404) return null; // If no website exists
      if (!res.ok) throw new Error("Failed to fetch website");
      const data = await res.json();
      // Handle empty response gracefully
      if (!data) return null;
      return api.websites.get.responses[200].parse(data);
    },
    retry: false,
  });
}

export function useCreateWebsite() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateWebsiteInput) => {
      const validated = api.websites.create.input.parse(data);
      const res = await fetch(api.websites.create.path, {
        method: api.websites.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create website");
      }
      return api.websites.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.websites.get.path] });
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}

export function useUploadWebsite() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, file }: { id: number, file: File }) => {
      const url = buildUrl(api.websites.upload.path, { id });
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(url, {
        method: api.websites.upload.method,
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Upload failed");
      }
      return api.websites.upload.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      toast({
        title: "تم الرفع بنجاح",
        description: "جاري معالجة ونشر ملفات موقعك...",
      });
      queryClient.invalidateQueries({ queryKey: [api.websites.get.path] });
    },
    onError: (error) => {
      toast({
        title: "فشل الرفع",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
