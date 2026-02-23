import { ReactNode } from "react";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  delay?: number;
}

export function StatCard({ title, value, icon, description, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className="bg-card rounded-2xl p-6 border border-border/50 shadow-lg relative overflow-hidden group hover:border-primary/50 transition-colors"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors"></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-muted-foreground font-medium">{title}</h3>
        <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-primary border border-border/50">
          {icon}
        </div>
      </div>
      
      <div className="relative z-10">
        <div className="text-3xl font-bold text-white">{value}</div>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
    </motion.div>
  );
}
