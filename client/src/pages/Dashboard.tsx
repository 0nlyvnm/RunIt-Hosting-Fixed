import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/ui/StatCard";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useMyWebsite, useCreateWebsite, useUploadWebsite } from "@/hooks/use-websites";
import { Globe, Activity, Users, Clock, UploadCloud, Copy, CheckCircle2, Server, LogOut, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: website, isLoading: siteLoading } = useMyWebsite();
  const logout = useLogout();
  const { toast } = useToast();

  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    toast({ title: "تم النسخ بنجاح", duration: 2000 });
    setTimeout(() => setCopied(null), 2000);
  };

  if (userLoading || siteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    window.location.href = "/";
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">أهلاً بك، {user.username}</h1>
            <p className="text-muted-foreground">قم بإدارة موقعك وإعدادات الاستضافة من هنا.</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="w-4 h-4 me-2" />
            تسجيل الخروج
          </Button>
        </div>

        <AnimatePresence mode="wait">
          {!website ? (
            <CreateWebsiteView key="create" />
          ) : (
            <ManageWebsiteView key="manage" website={website} copyToClipboard={copyToClipboard} copied={copied} />
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

function CreateWebsiteView() {
  const [subdomain, setSubdomain] = useState("");
  const createMutation = useCreateWebsite();
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (countdown === 0 && createMutation.isSuccess) {
      // Allow the parent component to refetch/show dashboard naturally when countdown ends
    }
    return () => clearTimeout(timer);
  }, [countdown, createMutation.isSuccess]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subdomain || subdomain.length < 3) return;
    
    setCountdown(30);
    createMutation.mutate({ subdomain });
  };

  if (countdown > 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center py-20"
      >
        <div className="w-32 h-32 mx-auto relative flex items-center justify-center mb-8">
          <svg className="w-full h-full animate-spin-slow text-primary/20" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="50" cy="50" r="48" fill="none" stroke="hsl(var(--primary))" strokeWidth="4" strokeDasharray="300" strokeDashoffset={300 - (countdown / 30) * 300} className="transition-all duration-1000 ease-linear" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-bold text-white">{countdown}</span>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">جاري تجهيز الخادم الخاص بك...</h2>
        <p className="text-muted-foreground">يرجى الانتظار، نقوم بإعداد بيئة الاستضافة وحجز النطاق الفرعي.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto mt-10"
    >
      <div className="bg-card border border-border rounded-3xl p-8 md:p-12 shadow-2xl box-glow relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-orange-400" />
        
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-background rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-inner border border-border/50">
            <Globe className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">إنشاء موقع جديد</h2>
          <p className="text-muted-foreground">اختر اسماً فريداً لنطاقك الفرعي للبدء في استضافة موقعك.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 ms-1">اسم النطاق الفرعي (Subdomain)</label>
            <div className="flex relative" dir="ltr">
              <span className="inline-flex items-center px-4 rounded-s-xl border border-e-0 border-border bg-background text-muted-foreground text-sm">
                .runit.qzz.io
              </span>
              <Input 
                dir="ltr"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="my-awesome-site"
                className="rounded-s-none rounded-e-xl h-14 bg-background border-border focus:ring-primary focus:border-primary text-white text-lg placeholder:text-gray-600"
                disabled={createMutation.isPending || countdown > 0}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2 ms-1 text-end" dir="rtl">
              يُسمح بالأحرف الإنجليزية الصغيرة، الأرقام، والشرطة (-) فقط.
            </p>
          </div>

          <Button 
            type="submit" 
            disabled={!subdomain || createMutation.isPending || countdown > 0}
            className="w-full h-14 text-lg rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all"
          >
            {createMutation.isPending ? "جاري الإنشاء..." : "إنشاء الموقع الآن"}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}

function ManageWebsiteView({ website, copyToClipboard, copied }: any) {
  const uploadMutation = useUploadWebsite();
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/zip': ['.zip'],
      'text/html': ['.html']
    },
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        uploadMutation.mutate({ id: website.id, file: acceptedFiles[0] });
      }
    }
  });

  const fullUrl = `${website.subdomain}.runit.qzz.io`;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header Card */}
      <div className="bg-gradient-to-br from-card to-background border border-border/50 rounded-3xl p-8 relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -me-32 -mt-32" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-white" dir="ltr">{fullUrl}</h2>
              <button 
                onClick={() => copyToClipboard(fullUrl, 'url')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                {copied === 'url' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            
            <div className="flex items-center gap-4 text-sm">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                website.status === 'active' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                website.status === 'processing' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                'bg-gray-500/10 border-gray-500/20 text-gray-400'
              }`}>
                <span className={`w-2 h-2 rounded-full ${website.status === 'active' ? 'bg-green-500' : website.status === 'processing' ? 'bg-orange-500 animate-pulse' : 'bg-gray-500'}`} />
                {website.status === 'active' ? 'نشط' : website.status === 'processing' ? 'جاري المعالجة' : 'في الانتظار'}
              </span>
              
              {website.serverIp && (
                <div className="flex items-center gap-2 text-muted-foreground bg-background/50 px-3 py-1 rounded-full border border-border/50">
                  <Server className="w-4 h-4" />
                  <span dir="ltr">{website.serverIp}</span>
                  <button onClick={() => copyToClipboard(website.serverIp, 'ip')} className="hover:text-white ms-1">
                     {copied === 'ip' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <Button 
            className="bg-white text-background hover:bg-gray-200 shadow-lg rounded-xl h-12 px-6"
            onClick={() => window.open(`https://${fullUrl}`, '_blank')}
            disabled={website.status !== 'active'}
          >
            زيارة الموقع
            <ArrowLeft className="w-4 h-4 ms-2" />
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          delay={0.1}
          title="الزوار" 
          value={website.analytics?.visitors || 0} 
          icon={<Users className="w-5 h-5" />} 
          description="إجمالي الزوار الفريدين"
        />
        <StatCard 
          delay={0.2}
          title="الطلبات (Requests)" 
          value={website.analytics?.requests || 0} 
          icon={<Activity className="w-5 h-5" />} 
          description="إجمالي الطلبات الناجحة"
        />
        <StatCard 
          delay={0.3}
          title="وقت الاستجابة (Ping)" 
          value={`${website.analytics?.ping || 0}ms`} 
          icon={<Server className="w-5 h-5" />} 
          description="متوسط سرعة الخادم"
        />
        <StatCard 
          delay={0.4}
          title="وقت التشغيل (Uptime)" 
          value={`${website.analytics?.uptime || 100}%`} 
          icon={<Clock className="w-5 h-5" />} 
          description="نسبة التوافر"
        />
      </div>

      {/* Upload Section */}
      <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-6">رفع أو تحديث ملفات الموقع</h3>
        
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border hover:border-primary/50 hover:bg-background/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="w-20 h-20 bg-background rounded-full mx-auto flex items-center justify-center mb-6 shadow-inner border border-border/50">
            {uploadMutation.isPending ? (
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            ) : (
              <UploadCloud className={`w-10 h-10 ${isDragActive ? 'text-primary' : 'text-gray-400'}`} />
            )}
          </div>
          
          {uploadMutation.isPending ? (
            <div>
              <p className="text-xl font-bold text-primary mb-2">جاري التحقق من الملفات...</p>
              <p className="text-muted-foreground text-sm">نبحث عن ملف index.html لمعالجته.</p>
            </div>
          ) : (
            <div>
              <p className="text-xl font-semibold text-white mb-2">اسحب وأفلت مجلد الموقع أو ملف ZIP هنا</p>
              <p className="text-muted-foreground text-sm mb-6">أو انقر لاختيار الملفات من جهازك</p>
              <div className="inline-flex items-center gap-2 text-xs text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                تأكد من وجود ملف index.html في المجلد الرئيسي
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Simple Arrow icon for buttons
function ArrowLeft(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 19-7-7 7-7"/>
      <path d="M19 12H5"/>
    </svg>
  );
}
