import { PrismaClient } from "../src/generated/prisma/client.js";
import bcrypt from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import "dotenv/config";

const adapter = new PrismaNeon({
  // @ts-ignore
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("Seeding database...");

  // Clean existing data in correct order (FK constraints)
  // Tasks first → Projects → Users
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // ─── Users ────────────────────────────────────────────────────────────────

  const adminPassword = await bcrypt.hash("password123", 10);
  const memberPassword = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@example.com",
      password_hash: adminPassword,
      role: "ADMIN",
    },
  });

  const member = await prisma.user.create({
    data: {
      name: "Member User",
      email: "member@example.com",
      password_hash: memberPassword,
      role: "MEMBER",
    },
  });

  console.log(`Created users: ${admin.email}, ${member.email}`);

  // ─── Projects ─────────────────────────────────────────────────────────────

  const project1 = await prisma.project.create({
    data: {
      name: "Website Redesign",
      description: "Redesign the company website with a modern UI",
      owner_id: admin.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: "Mobile App",
      description: "Build a cross-platform mobile application",
      owner_id: admin.id,
    },
  });

  console.log(`Created projects: ${project1.name}, ${project2.name}`);

  // ─── Tasks ────────────────────────────────────────────────────────────────

  // Tasks for Website Redesign
  await prisma.task.createMany({
    data: [
      {
        title: "Design homepage mockup",
        description: "Create wireframes and mockups for the new homepage",
        status: "DONE",
        priority: "HIGH",
        project_id: project1.id,
        assignee_id: member.id,
        due_date: new Date("2026-12-01"),
      },
      {
        title: "Implement navigation component",
        description: "Build the responsive navigation bar in React",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        project_id: project1.id,
        assignee_id: member.id,
        due_date: new Date("2026-12-10"),
      },
      {
        title: "Write SEO metadata",
        description: "Add proper meta tags for search engine optimization",
        status: "TODO",
        priority: "LOW",
        project_id: project1.id,
        due_date: new Date("2026-12-20"),
      },
    ],
  });

  // Tasks for Mobile App
  await prisma.task.createMany({
    data: [
      {
        title: "Set up React Native project",
        description:
          "Initialize the project with Expo and configure navigation",
        status: "DONE",
        priority: "HIGH",
        project_id: project2.id,
        assignee_id: admin.id,
        due_date: new Date("2026-11-15"),
      },
      {
        title: "Build authentication screens",
        description: "Create login and register screens with form validation",
        status: "IN_PROGRESS",
        priority: "HIGH",
        project_id: project2.id,
        assignee_id: member.id,
        due_date: new Date("2026-12-05"),
      },
      {
        title: "Integrate push notifications",
        description: "Set up Firebase Cloud Messaging for push notifications",
        status: "TODO",
        priority: "MEDIUM",
        project_id: project2.id,
        due_date: new Date("2026-12-25"),
      },
    ],
  });

  console.log("Created 6 tasks across 2 projects");
  console.log("Seeding complete!");
  console.log("─────────────────────────────");
  console.log("Test credentials:");
  console.log("  Admin  → admin@example.com  / password123");
  console.log("  Member → member@example.com / password123");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    // @ts-ignore
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
