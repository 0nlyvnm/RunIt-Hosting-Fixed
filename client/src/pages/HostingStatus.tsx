import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useHostingStatus } from "@/hooks/use-hosting";
import { Server, Activity, Globe, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function HostingStatus() {
  const { data: status, isLoading } = useHostingStatus();

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar />

      <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6 box-glow"
          >
            <Activity className="w-10 h-10" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            حالة الخوادم والاستضافة
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            نحن نؤمن بالشفافية الكاملة. إليك إحصائيات حية عن أداء منصة RunIt والمواقع المستضافة عليها.
          </motion.p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : status ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-12"
          >
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Globe className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">إجمالي المواقع</p>
                  <p className="text-3xl font-bold text-white">{status.totalWebsites}</p>
                </div>
              </div>
              
              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                  <Server className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">مواقع نشطة حالياً</p>
                  <p className="text-3xl font-bold text-white">{status.activeWebsites}</p>
                </div>
              </div>

              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Activity className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">استقرار المنصة</p>
                  <p className="text-3xl font-bold text-white">99.9%</p>
                </div>
              </div>
            </div>

            {/* Websites List */}
            <div className="bg-card border border-border/50 rounded-3xl shadow-xl overflow-hidden">
              <div className="p-6 border-b border-border/50 bg-background/50">
                <h2 className="text-xl font-bold text-white">حالة المواقع المميزة (Premium Subdomains)</h2>
              </div>
              <div className="divide-y divide-border/50">
                {/* Platform Status Item */}
                <div className="p-6 flex flex-col sm:flex-row justify-between items-center gap-4 hover:bg-background/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white" dir="ltr">runit.qzz.io</p>
                      <p className="text-sm text-muted-foreground">المنصة الرئيسية</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-end">
                      <p className="text-sm text-muted-foreground mb-1">وقت التشغيل</p>
                      <p className="font-bold text-white">100%</p>
                    </div>
                    <div className="flex items-center gap-2 bg-green-500/10 text-green-400 px-4 py-2 rounded-full border border-green-500/20">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-sm font-medium">تعمل بامتياز</span>
                    </div>
                  </div>
                </div>

                {/* Example from Prompt */}
                <div className="p-6 flex flex-col sm:flex-row justify-between items-center gap-4 hover:bg-background/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white" dir="ltr">tunisia.qzz.io</p>
                      <p className="text-sm text-muted-foreground">Premium Subdomain</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-end">
                      <p className="text-sm text-muted-foreground mb-1">وقت التشغيل</p>
                      <p className="font-bold text-white">25%</p>
                    </div>
                    <div className="flex items-center gap-2 bg-orange-500/10 text-orange-400 px-4 py-2 rounded-full border border-orange-500/20">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">جاري التحديث</span>
                    </div>
                  </div>
                </div>

                {/* Dynamic Websites */}
                {status.websites.slice(0, 5).map((site, i) => (
                  <div key={i} className="p-6 flex flex-col sm:flex-row justify-between items-center gap-4 hover:bg-background/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center text-gray-400 border border-border/50">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-lg font-bold text-white" dir="ltr">{site.subdomain}.runit.qzz.io</p>
                        <p className="text-sm text-muted-foreground">موقع مستخدم</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-end">
                        <p className="text-sm text-muted-foreground mb-1">وقت التشغيل</p>
                        <p className="font-bold text-white">{site.uptime}%</p>
                      </div>
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${
                        site.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                      }`}>
                        {site.status === 'active' ? <CheckCircle2 className="w-4 h-4" /> : <Loader2 className="w-4 h-4 animate-spin" />}
                        <span className="text-sm font-medium">{site.status === 'active' ? 'نشط' : 'معالجة'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
