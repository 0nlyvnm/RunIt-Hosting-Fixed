import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

function PageLayout({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <h1 className="text-4xl font-bold text-white mb-8 border-b border-border/50 pb-6">{title}</h1>
        <div className="prose prose-invert prose-orange max-w-none">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function About() {
  return (
    <PageLayout title="من نحن">
      <p className="text-lg text-gray-300 leading-relaxed mb-6">
        تأسست منصة RunIt بهدف توفير بيئة استضافة سريعة، آمنة، ومجانية للمطورين والمبدعين في العالم العربي.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">رؤيتنا</h3>
      <p className="text-gray-300 leading-relaxed">
        نسعى لأن نكون الخيار الأول للمطورين العرب عند التفكير في استضافة المواقع الثابتة (Static Websites). نقدم بنية تحتية قوية تعتمد على تقنيات حديثة لضمان أقصى سرعة وأعلى نسبة توافر.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">ماذا نقدم؟</h3>
      <ul className="list-disc list-inside text-gray-300 space-y-2">
        <li>استضافة مجانية للمواقع الثابتة.</li>
        <li>نطاق فرعي مخصص احترافي.</li>
        <li>شهادات SSL مجانية لجميع المواقع.</li>
        <li>إحصائيات دقيقة ومباشرة.</li>
        <li>نشر تلقائي بمجرد رفع الملفات.</li>
      </ul>
    </PageLayout>
  );
}

export function Terms() {
  return (
    <PageLayout title="شروط الاستخدام">
      <p className="text-gray-300 leading-relaxed mb-6">
        يرجى قراءة هذه الشروط بعناية قبل استخدام منصة RunIt.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">1. قبول الشروط</h3>
      <p className="text-gray-300 leading-relaxed">
        باستخدامك لمنصتنا، فإنك توافق على الالتزام بهذه الشروط. إذا كنت لا توافق على أي جزء منها، فلا يجوز لك استخدام خدماتنا.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">2. المحتوى المسموح</h3>
      <p className="text-gray-300 leading-relaxed">
        أنت مسؤول مسؤولية كاملة عن المحتوى الذي تقوم برفعه. يُمنع منعاً باتاً رفع أي محتوى ضار، احتيالي، أو ينتهك حقوق الملكية الفكرية. نحتفظ بالحق في حذف أي موقع ينتهك هذه القواعد دون سابق إنذار.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">3. توافر الخدمة</h3>
      <p className="text-gray-300 leading-relaxed">
        نسعى جاهدين لإبقاء الخدمة متاحة بنسبة 100%، ولكننا لا نضمن عدم حدوث انقطاعات بسبب الصيانة أو ظروف خارجة عن إرادتنا.
      </p>
    </PageLayout>
  );
}

export function Privacy() {
  return (
    <PageLayout title="سياسة الخصوصية">
      <p className="text-gray-300 leading-relaxed mb-6">
        خصوصيتك تهمنا. توضح هذه السياسة كيف نقوم بجمع واستخدام بياناتك.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">البيانات التي نجمعها</h3>
      <p className="text-gray-300 leading-relaxed">
        نحن نستخدم GitHub لتسجيل الدخول، ولذلك نجمع فقط المعلومات الأساسية المطلوبة لإنشاء حسابك (مثل اسم المستخدم والبريد الإلكتروني إن وجد).
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">كيفية الاستخدام</h3>
      <p className="text-gray-300 leading-relaxed">
        تُستخدم هذه البيانات فقط لربط مواقعك بحسابك وللتواصل معك إذا لزم الأمر. لا نقوم ببيع أو مشاركة بياناتك مع أطراف ثالثة لأغراض تسويقية.
      </p>
      <h3 className="text-2xl font-bold text-white mt-8 mb-4">إحصائيات المواقع</h3>
      <p className="text-gray-300 leading-relaxed">
        نقوم بجمع إحصائيات عامة عن زوار المواقع المستضافة (مثل عدد الطلبات والزيارات) لعرضها في لوحة التحكم الخاصة بك.
      </p>
    </PageLayout>
  );
}
