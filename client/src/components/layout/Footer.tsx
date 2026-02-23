import { Link } from "wouter";
import { Server } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Server className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Run<span className="text-primary">It</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              أفضل منصة عربية لاستضافة المواقع الثابتة. ارفع ملفاتك، احصل على نطاق فرعي مجاني، وانطلق للعالم في ثوانٍ معدودة.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">روابط سريعة</h3>
            <ul className="space-y-3">
              <li><Link href="/hosting-status" className="text-muted-foreground hover:text-primary transition-colors text-sm">حالة الاستضافة</Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors text-sm">من نحن</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">قانوني</h3>
            <ul className="space-y-3">
              <li><Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors text-sm">شروط الاستخدام</Link></li>
              <li><Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors text-sm">سياسة الخصوصية</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border/50 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} RunIt. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
