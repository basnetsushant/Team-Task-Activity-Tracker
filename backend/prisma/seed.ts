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

  const hashPassword = (pwd: string) => bcrypt.hashSync(pwd, 10);

  // Create multiple users
  const susanta = await prisma.user.create({
    data: {
      name: "Susanta",
      email: "susanta@test.com",
      password_hash: hashPassword("Test@123456"),
      role: "ADMIN",
    },
  });

  const ram = await prisma.user.create({
    data: {
      name: "Ram",
      email: "ram@test.com",
      password_hash: hashPassword("Test@123456"),
      role: "MEMBER",
    },
  });

  const priya = await prisma.user.create({
    data: {
      name: "Priya",
      email: "priya@test.com",
      password_hash: hashPassword("Test@123456"),
      role: "MEMBER",
    },
  });

  const arjun = await prisma.user.create({
    data: {
      name: "Arjun",
      email: "arjun@test.com",
      password_hash: hashPassword("Test@123456"),
      role: "MEMBER",
    },
  });

  const sophia = await prisma.user.create({
    data: {
      name: "Sophia",
      email: "sophia@test.com",
      password_hash: hashPassword("Test@123456"),
      role: "MEMBER",
    },
  });

  console.log(`✓ Created 5 users`);

  // ─── Projects ─────────────────────────────────────────────────────────────

  // Susanta owns Q4 Development project
  const q4Project = await prisma.project.create({
    data: {
      name: "Q4 Development",
      description: "Q4 roadmap and features for the main platform",
      owner_id: susanta.id,
    },
  });

  // Susanta owns Website Redesign project
  const websiteProject = await prisma.project.create({
    data: {
      name: "Website Redesign",
      description: "Redesign the company website with modern UI/UX",
      owner_id: susanta.id,
    },
  });

  // Susanta owns Mobile App project
  const mobileProject = await prisma.project.create({
    data: {
      name: "Mobile App v2.0",
      description: "Build cross-platform mobile application using React Native",
      owner_id: susanta.id,
    },
  });

  // Ram owns a project
  const ramProject = await prisma.project.create({
    data: {
      name: "Backend API",
      description: "Design and implement RESTful API for microservices",
      owner_id: ram.id,
    },
  });

  // Priya owns a project
  const priyaProject = await prisma.project.create({
    data: {
      name: "Database Optimization",
      description: "Optimize database queries and indexing",
      owner_id: priya.id,
    },
  });

  console.log(`✓ Created 5 projects`);

  // ─── Tasks ────────────────────────────────────────────────────────────────

  // Q4 Development tasks (assigned to Ram, Priya, Arjun)
  await prisma.task.createMany({
    data: [
      {
        title: "API Authentication",
        description: "Implement JWT auth for secure API access",
        status: "TODO",
        priority: "HIGH",
        project_id: q4Project.id,
        assignee_id: ram.id,
        due_date: new Date("2026-12-15"),
      },
      {
        title: "Database Schema Migration",
        description: "Migrate database to new schema with proper indexing",
        status: "TODO",
        priority: "MEDIUM",
        project_id: q4Project.id,
        assignee_id: priya.id,
        due_date: new Date("2026-12-10"),
      },
      {
        title: "Frontend UI Components",
        description: "Build reusable React components library",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        project_id: q4Project.id,
        assignee_id: arjun.id,
        due_date: new Date("2026-12-20"),
      },
      {
        title: "Setup CI/CD Pipeline",
        description: "Configure GitHub Actions for automated testing and deployment",
        status: "TODO",
        priority: "HIGH",
        project_id: q4Project.id,
        assignee_id: sophia.id,
        due_date: new Date("2026-12-08"),
      },
    ],
  });

  // Website Redesign tasks
  await prisma.task.createMany({
    data: [
      {
        title: "Design homepage mockup",
        description: "Create Figma wireframes and high-fidelity mockups",
        status: "DONE",
        priority: "HIGH",
        project_id: websiteProject.id,
        assignee_id: priya.id,
        due_date: new Date("2026-12-01"),
      },
      {
        title: "Implement navigation component",
        description: "Build responsive navigation in React with animations",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        project_id: websiteProject.id,
        assignee_id: ram.id,
        due_date: new Date("2026-12-10"),
      },
      {
        title: "Write SEO metadata",
        description: "Add meta tags, structured data, and sitemap",
        status: "TODO",
        priority: "LOW",
        project_id: websiteProject.id,
        due_date: new Date("2026-12-20"),
      },
      {
        title: "Create contact form",
        description: "Build contact form with email notifications",
        status: "TODO",
        priority: "MEDIUM",
        project_id: websiteProject.id,
        assignee_id: arjun.id,
        due_date: new Date("2026-12-15"),
      },
      {
        title: "Setup hosting and DNS",
        description: "Deploy to production server and configure domain",
        status: "TODO",
        priority: "HIGH",
        project_id: websiteProject.id,
        due_date: new Date("2026-12-25"),
      },
    ],
  });

  // Mobile App v2.0 tasks
  await prisma.task.createMany({
    data: [
      {
        title: "Setup React Native project",
        description: "Initialize Expo project with TypeScript and routing",
        status: "DONE",
        priority: "HIGH",
        project_id: mobileProject.id,
        assignee_id: arjun.id,
        due_date: new Date("2026-11-15"),
      },
      {
        title: "Build authentication screens",
        description: "Create login, register, and password reset screens",
        status: "IN_PROGRESS",
        priority: "HIGH",
        project_id: mobileProject.id,
        assignee_id: sophia.id,
        due_date: new Date("2026-12-05"),
      },
      {
        title: "Integrate push notifications",
        description: "Setup Firebase Cloud Messaging for push notifications",
        status: "TODO",
        priority: "MEDIUM",
        project_id: mobileProject.id,
        assignee_id: ram.id,
        due_date: new Date("2026-12-25"),
      },
      {
        title: "Implement offline sync",
        description: "Add local storage and sync when online",
        status: "TODO",
        priority: "MEDIUM",
        project_id: mobileProject.id,
        assignee_id: priya.id,
        due_date: new Date("2026-12-28"),
      },
      {
        title: "Setup analytics",
        description: "Integrate Mixpanel for user analytics and tracking",
        status: "TODO",
        priority: "LOW",
        project_id: mobileProject.id,
        due_date: new Date("2027-01-05"),
      },
    ],
  });

  // Backend API tasks (Ram's project)
  await prisma.task.createMany({
    data: [
      {
        title: "Design API endpoints",
        description: "Define RESTful endpoints and document with OpenAPI",
        status: "DONE",
        priority: "HIGH",
        project_id: ramProject.id,
        assignee_id: susanta.id,
        due_date: new Date("2026-12-01"),
      },
      {
        title: "Implement user service",
        description: "Create CRUD operations and permission checks",
        status: "IN_PROGRESS",
        priority: "HIGH",
        project_id: ramProject.id,
        assignee_id: priya.id,
        due_date: new Date("2026-12-10"),
      },
      {
        title: "Setup API rate limiting",
        description: "Implement rate limiting and throttling",
        status: "TODO",
        priority: "MEDIUM",
        project_id: ramProject.id,
        assignee_id: arjun.id,
        due_date: new Date("2026-12-15"),
      },
    ],
  });

  // Database Optimization tasks (Priya's project)
  await prisma.task.createMany({
    data: [
      {
        title: "Analyze slow queries",
        description: "Identify and profile database query performance issues",
        status: "DONE",
        priority: "HIGH",
        project_id: priyaProject.id,
        assignee_id: susanta.id,
        due_date: new Date("2026-12-01"),
      },
      {
        title: "Create database indexes",
        description: "Add indexes on frequently queried columns",
        status: "IN_PROGRESS",
        priority: "HIGH",
        project_id: priyaProject.id,
        assignee_id: sophia.id,
        due_date: new Date("2026-12-08"),
      },
      {
        title: "Implement query caching",
        description: "Setup Redis caching for frequently accessed data",
        status: "TODO",
        priority: "MEDIUM",
        project_id: priyaProject.id,
        assignee_id: ram.id,
        due_date: new Date("2026-12-18"),
      },
      {
        title: "Setup database monitoring",
        description: "Configure monitoring and alerts for database metrics",
        status: "TODO",
        priority: "MEDIUM",
        project_id: priyaProject.id,
        assignee_id: arjun.id,
        due_date: new Date("2026-12-22"),
      },
    ],
  });

  console.log(`✓ Created 20 tasks across 5 projects`);
  console.log("\n" + "=".repeat(50));
  console.log("✓ Seeding complete!");
  console.log("=".repeat(50));
  console.log("\nTest Accounts:");
  console.log("  Susanta (Owner)  → susanta@test.com   / Test@123456");
  console.log("  Ram (Member)     → ram@test.com       / Test@123456");
  console.log("  Priya (Member)   → priya@test.com     / Test@123456");
  console.log("  Arjun (Member)   → arjun@test.com     / Test@123456");
  console.log("  Sophia (Member)  → sophia@test.com    / Test@123456");
  console.log("\n" + "=".repeat(50));
  console.log("Summary:");
  console.log("  5 Users");
  console.log("  5 Projects");
  console.log("  20 Tasks");
  console.log("=".repeat(50) + "\n");
}

main()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    // @ts-ignore
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
