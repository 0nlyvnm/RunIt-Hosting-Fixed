import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useHostingStatus() {
  return useQuery({
    queryKey: [api.hosting.status.path],
    queryFn: async () => {
      const res = await fetch(api.hosting.status.path);
      if (!res.ok) throw new Error("Failed to fetch hosting status");
      const data = await res.json();
      return api.hosting.status.responses[200].parse(data);
    },
    refetchInterval: 30000, // Refresh every 30s
  });
}
