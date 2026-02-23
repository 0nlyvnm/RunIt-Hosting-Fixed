# RunIt - منصة استضافة المواقع

## نظرة عامة
RunIt هي منصة استضافة مواقع باللغة العربية (مشابهة لـ Netlify) تتيح للمستخدمين:
- تسجيل الدخول عبر GitHub OAuth فقط
- استضافة موقع واحد لكل حساب
- رفع ملفات المواقع (مجلد أو ملف zip)
- الحصول على subdomain مخصص: [اسم].runit.qzz.io
- مراقبة إحصائيات الموقع في الوقت الفعلي

## التصميم
- الخلفية: أزرق داكن (#0a1628)
- الأزرار: برتقالي نابض (#ff6b35)
- واجهة كاملة بالعربية (RTL)

## المعلومات الفنية

### المصادقة (Authentication)
- GitHub OAuth باستخدام بيانات الاعتماد المخصصة
- Client ID: Ov23liS3sufcTMieE8an
- Callback URL: https://runit.qzz.io/auth/github/callback
- الجلسات محفوظة عبر express-session

### قاعدة البيانات
**Tables:**
- `users` - معلومات المستخدمين من GitHub
- `websites` - المواقع المستضافة (موقع واحد لكل مستخدم)
- `deployments` - سجل عمليات النشر
- `analytics` - إحصائيات الوقت الفعلي (requests, ping, visitors, uptime)

### البنية
```
shared/
  schema.ts      - نماذج البيانات (Drizzle ORM)
  routes.ts      - عقد API

server/
  db.ts          - اتصال قاعدة البيانات
  storage.ts     - طبقة التخزين مع جميع عمليات CRUD
  auth.ts        - GitHub OAuth flow
  routes.ts      - نقاط نهاية API
  index.ts       - إعداد Express مع sessions

client/
  pages/         - صفحات التطبيق (Landing, Dashboard, HostingStatus, Static)
  components/    - مكونات UI
  hooks/         - Custom hooks للمصادقة والمواقع
```

### المميزات الرئيسية

#### رفع الملفات
- دعم المجلدات وملفات ZIP
- التحقق الإلزامي من وجود index.html
- معالجة التحميل باستخدام multer و adm-zip
- endpoint: `POST /api/websites/:id/upload`

#### إدارة Subdomain
- التحقق من التنسيق: أحرف صغيرة، أرقام، شرطات فقط
- التحقق من التفرد
- معلومات Cloudflare للإنتاج:
  - Zone ID: 57190697ec051cc9d3ad954f7db6a15f
  - Account ID: fb8592d1f18dc6752ec529cad6c7fef1
  - API Token: af80211d0bfd7579c6a95545af70776a81dc5

#### التوقيت
- إنشاء Subdomain: 30 ثانية
- معالجة النشر: 60 ثانية
- تحديث حالة الموقع تلقائيًا

#### الإحصائيات
- الطلبات (Requests)
- Ping (بالميلي ثانية)
- الزوار (Visitors)
- وقت التشغيل (Uptime %)
- عرض Server IP

### الصفحات
- `/` - الصفحة الرئيسية (Landing) للزوار غير المسجلين
- `/dashboard` - لوحة التحكم (Dashboard) للمستخدمين المسجلين
- `/hosting-status` - حالة الاستضافة العامة
- `/about` - من نحن
- `/terms` - شروط الاستخدام
- `/privacy` - سياسة الخصوصية

### API Routes
- `GET /api/auth/me` - الحصول على المستخدم الحالي
- `POST /api/auth/logout` - تسجيل الخروج
- `GET /api/websites/my` - الحصول على موقع المستخدم
- `POST /api/websites` - إنشاء موقع جديد
- `POST /api/websites/:id/upload` - رفع ملفات الموقع
- `GET /api/hosting/status` - إحصائيات الاستضافة العامة
- `GET /api/analytics/:websiteId` - إحصائيات موقع محدد

### المتغيرات البيئية
- `DATABASE_URL` - سلسلة اتصال PostgreSQL
- `SESSION_SECRET` - سر الجلسة
- `NODE_ENV` - البيئة (development/production)

### الحزم الرئيسية
**Backend:**
- express - خادم الويب
- drizzle-orm - ORM لقاعدة البيانات
- express-session - إدارة الجلسات
- multer - رفع الملفات
- adm-zip - معالجة ملفات ZIP

**Frontend:**
- React + TypeScript
- Wouter - التوجيه
- TanStack Query - إدارة الحالة
- Framer Motion - الرسوم المتحركة
- React Dropzone - رفع الملفات بالسحب والإفلات
- Tailwind CSS - التصميم

### البدء
```bash
npm run dev
```

يشغل Express server للخلفية و Vite server للواجهة على نفس المنفذ.

### قاعدة البيانات
```bash
npm run db:push
```

يزامن مخطط قاعدة البيانات مع PostgreSQL.

## الملاحظات
- كل مستخدم يمكنه استضافة موقع واحد فقط
- يتم إنشاء بيانات تجريبية تلقائيًا في أول بدء
- الواجهة بالكامل بالعربية مع دعم RTL
- تصميم احترافي بألوان أزرق داكن وبرتقالي نابض
