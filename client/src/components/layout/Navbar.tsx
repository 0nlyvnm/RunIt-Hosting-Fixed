import { Link } from "wouter";
import { Server, LogIn, LayoutDashboard } from "lucide-react";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { data: user, isLoading } = useUser();

  const handleLogin = () => {
    window.location.href = "/auth/github"; // Redirect to backend OAuth route
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/50 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
                <Server className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Run<span className="text-primary">It</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/hosting-status" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                حالة الاستضافة
              </Link>
              <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                من نحن
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isLoading && (
              user ? (
                <Link href="/dashboard" className="block">
                  <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300 px-6">
                    <LayoutDashboard className="w-4 h-4 me-2" />
                    لوحة التحكم
                  </Button>
                </Link>
              ) : (
                <Button 
                  onClick={handleLogin}
                  className="bg-[#24292e] hover:bg-[#2f363d] text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 px-6 border border-white/10"
                >
                  <LogIn className="w-4 h-4 me-2" />
                  تسجيل الدخول عبر Github
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
