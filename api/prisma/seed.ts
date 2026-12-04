import { PrismaClient, Role, ReportStatus } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

const categories = ["Water & Sanitation", "Waste", "Roads", "Street Lighting", "Drainage", "Public Spaces"];

const samples = [
  { title: "Broken borehole pump at the market", area: "Kikuyu Market", cat: "Water & Sanitation" },
  { title: "Overflowing waste bin near the school", area: "Kikuyu Town", cat: "Waste" },
  { title: "Large pothole on the main road", area: "Thogoto", cat: "Roads" },
  { title: "Street lights out for two weeks", area: "Gikambura", cat: "Street Lighting" },
  { title: "Blocked drainage floods the footpath", area: "Muguga", cat: "Drainage" },
  { title: "Public park benches are broken", area: "Kikuyu Town", cat: "Public Spaces" },
  { title: "Leaking water pipe wasting water", area: "Thogoto", cat: "Water & Sanitation" },
  { title: "Illegal dumping at the stream bank", area: "Gikambura", cat: "Waste" },
  { title: "Missing manhole cover is dangerous", area: "Muguga", cat: "Roads" },
  { title: "Dark footpath near the bus stage", area: "Kikuyu Market", cat: "Street Lighting" },
];

async function main() {
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD ?? "Password123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@cityfix.test" },
    update: {},
    create: { name: "CityFix Admin", email: "admin@cityfix.test", password: hash, role: Role.ADMIN },
  });

  const resident = await prisma.user.upsert({
    where: { email: "resident@cityfix.test" },
    update: {},
    create: { name: "Demo Resident", email: "resident@cityfix.test", password: hash, role: Role.RESIDENT },
  });

  const catMap: Record<string, number> = {};
  for (const name of categories) {
    const c = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
    catMap[name] = c.id;
  }

  if ((await prisma.report.count()) > 0) return; // don't duplicate reports on re-run

  const statuses: ReportStatus[] = ["REPORTED", "REPORTED", "IN_PROGRESS", "RESOLVED"];

  for (let i = 0; i < 20; i++) {
    const s = samples[i % samples.length];
    const status = statuses[i % statuses.length];
    const updates: { status: ReportStatus; note: string }[] = [{ status: "REPORTED", note: "Report submitted" }];
    if (status !== "REPORTED") updates.push({ status: "IN_PROGRESS", note: "Assigned to a field team" });
    if (status === "RESOLVED") updates.push({ status: "RESOLVED", note: "Issue fixed and verified" });

    await prisma.report.create({
      data: {
        title: i < samples.length ? s.title : `${s.title} (follow-up ${i})`,
        description: `${s.title}. This affects many residents in ${s.area} and needs attention.`,
        area: s.area,
        status,
        resolvedAt: status === "RESOLVED" ? new Date() : null,
        authorId: resident.id,
        categoryId: catMap[s.cat],
        updates: { create: updates },
      },
    });
  }
}

main().finally(() => prisma.$disconnect());