import "dotenv/config";
import { db, schema } from "../db";
import { eq, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Usage: npm run admin:set -- you@example.com 'StrongPassword' 'الاسم'
// Creates (or updates) an ADMIN account with your own credentials and
// disables the demo accounts created by db:seed (known public passwords).

const DEMO_EMAILS = ["admin@sfccapital.com", "analyst@sfccapital.com", "customer@sfccapital.com"];

async function main() {
  const [emailArg, password, nameArg] = process.argv.slice(2);
  const email = (emailArg || "").trim().toLowerCase();

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error("الإيميل غير صالح. الاستخدام: npm run admin:set -- you@example.com 'كلمة_المرور' 'الاسم'");
  }
  if (!password || password.length < 10) {
    throw new Error("كلمة المرور لازم تكون 10 أحرف على الأقل.");
  }
  if (DEMO_EMAILS.includes(email)) {
    throw new Error("استخدم إيميلك الحقيقي، مش إيميل من الحسابات التجريبية.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await db.select().from(schema.users).where(eq(schema.users.email, email));

  if (existing[0]) {
    await db
      .update(schema.users)
      .set({ passwordHash, role: "ADMIN", isActive: true, ...(nameArg ? { name: nameArg } : {}) })
      .where(eq(schema.users.id, existing[0].id));
    console.log(`تم تحديث الحساب وتحويله لأدمن: ${email}`);
  } else {
    await db.insert(schema.users).values({
      name: nameArg || "مدير النظام",
      email,
      passwordHash,
      role: "ADMIN",
    });
    console.log(`تم إنشاء حساب أدمن جديد: ${email}`);
  }

  const disabled = await db
    .update(schema.users)
    .set({ isActive: false })
    .where(inArray(schema.users.email, DEMO_EMAILS))
    .returning({ email: schema.users.email });
  console.log(`تم تعطيل الحسابات التجريبية: ${disabled.map((d) => d.email).join(", ") || "لا يوجد"}`);
}

main()
  .catch((e) => {
    console.error(e.message || e);
    process.exitCode = 1;
  })
  .finally(() => process.exit(process.exitCode ?? 0));
