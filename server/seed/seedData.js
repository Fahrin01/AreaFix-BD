import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";

import User from "../models/User.js";
import Area from "../models/Area.js";
import Category from "../models/Category.js";
import Report, { STATUSES } from "../models/Report.js";
import Comment from "../models/Comment.js";
import Vote from "../models/Vote.js";
import Notification from "../models/Notification.js";

dotenv.config();

// ---------------------------------------------------------------------------
// THIS FILE PRODUCES DEMO / SEED DATA ONLY.
// Every user, report, comment, and vote created here is synthetic sample
// data meant to make the dashboard, charts, rankings, map, and comparisons
// meaningful immediately after setup. It is NOT real civic data.
// ---------------------------------------------------------------------------

const AREAS = [
  { name: "Mirpur", city: "Dhaka", population: 1300000, latitude: 23.8223, longitude: 90.3654 },
  { name: "Uttara", city: "Dhaka", population: 700000, latitude: 23.8759, longitude: 90.3795 },
  { name: "Dhanmondi", city: "Dhaka", population: 480000, latitude: 23.7461, longitude: 90.3742 },
  { name: "Gulshan", city: "Dhaka", population: 300000, latitude: 23.7925, longitude: 90.4078 },
  { name: "Mohammadpur", city: "Dhaka", population: 650000, latitude: 23.7656, longitude: 90.3588 },
  { name: "Banani", city: "Dhaka", population: 220000, latitude: 23.7937, longitude: 90.4066 },
  { name: "Badda", city: "Dhaka", population: 540000, latitude: 23.7808, longitude: 90.4265 },
  { name: "Jatrabari", city: "Dhaka", population: 610000, latitude: 23.7104, longitude: 90.4331 },
  { name: "Wari", city: "Dhaka", population: 260000, latitude: 23.7185, longitude: 90.4213 },
  { name: "Tejgaon", city: "Dhaka", population: 390000, latitude: 23.7629, longitude: 90.3925 },
];

const CATEGORIES = [
  { name: "Waterlogging", description: "Standing/stagnant rainwater on streets or in homes", icon: "CloudRain" },
  { name: "Road Damage", description: "Potholes, cracked or broken road surfaces", icon: "Construction" },
  { name: "Garbage", description: "Uncollected waste, overflowing bins, illegal dumping", icon: "Trash2" },
  { name: "Street Light", description: "Broken, flickering, or missing street lighting", icon: "Lightbulb" },
  { name: "Water Supply", description: "Interrupted or contaminated water supply", icon: "Droplet" },
  { name: "Drainage", description: "Blocked or broken drains and sewer lines", icon: "Waves" },
  { name: "Traffic", description: "Congestion, signal failures, unsafe intersections", icon: "TrafficCone" },
  { name: "Noise Pollution", description: "Excessive noise from construction, traffic, or events", icon: "Volume2" },
  { name: "Safety Issues", description: "Unsafe structures, exposed wiring, poor lighting at night", icon: "ShieldAlert" },
  { name: "Electricity", description: "Power outages, exposed wires, transformer issues", icon: "Zap" },
  { name: "Other", description: "Any other local civic problem", icon: "HelpCircle" },
];

const SEVERITIES = ["Low", "Medium", "High", "Critical"];

const REPORT_TEMPLATES = {
  Waterlogging: [
    "Street is completely flooded after last night's rain",
    "Waterlogging near the market has blocked pedestrian movement",
    "Ankle-deep water has been standing here for three days",
  ],
  "Road Damage": [
    "Large pothole causing traffic to swerve dangerously",
    "Road surface has collapsed near the intersection",
    "Cracked pavement is a hazard for rickshaws and bikes",
  ],
  Garbage: [
    "Garbage has not been collected in over a week",
    "Overflowing bin is attracting stray animals and flies",
    "Illegal dumping site has formed behind the residential block",
  ],
  "Street Light": [
    "Street light has been out for two weeks, area is unsafe at night",
    "Flickering street lamp needs replacement",
    "No lighting on this stretch makes evening commute risky",
  ],
  "Water Supply": [
    "No water supply in this block since yesterday morning",
    "Supply water looks discolored and smells odd",
    "Low water pressure for the third day in a row",
  ],
  Drainage: [
    "Drain is completely blocked, causing water to back up",
    "Broken drain cover is a falling hazard",
    "Sewer line overflow near the corner shop",
  ],
  Traffic: [
    "Traffic signal has been malfunctioning for days",
    "Severe congestion every evening due to lane blockage",
    "Unsafe intersection with no working signal",
  ],
  "Noise Pollution": [
    "Construction noise continuing well past midnight",
    "Generator noise from nearby shop disturbing residents",
    "Loudspeakers running late into the night despite complaints",
  ],
  "Safety Issues": [
    "Exposed electrical wiring near the footpath",
    "Damaged railing on the overbridge is a fall risk",
    "Unstable scaffolding on the construction site next door",
  ],
  Electricity: [
    "Frequent power outages throughout the week",
    "Transformer sparking near the residential area",
    "Exposed cable hanging low over the walkway",
  ],
  Other: [
    "Stray dog problem has increased near the park",
    "Public toilet in poor condition, needs maintenance",
    "Tree fallen after storm is blocking the lane",
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDateWithinDays(days) {
  const now = Date.now();
  const past = now - Math.random() * days * 24 * 60 * 60 * 1000;
  return new Date(past);
}

function jitterCoord(value, spread = 0.02) {
  return value + (Math.random() - 0.5) * spread;
}

async function seed() {
  await connectDB();
  console.log("Connected. Clearing existing collections...");

  await Promise.all([
    User.deleteMany({}),
    Area.deleteMany({}),
    Category.deleteMany({}),
    Report.deleteMany({}),
    Comment.deleteMany({}),
    Vote.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  console.log("Seeding areas & categories...");
  const areaDocs = await Area.insertMany(AREAS);
  await Category.insertMany(CATEGORIES);

  console.log("Seeding users...");
  const demoPassword = "Password123";

  const admin = await User.create({
    name: "Admin User",
    email: "admin@areafixbd.com",
    password: demoPassword,
    area: "Dhanmondi",
    role: "admin",
  });

  const moderators = await User.create([
    { name: "Moderator Rafi", email: "moderator1@areafixbd.com", password: demoPassword, area: "Mirpur", role: "moderator" },
    { name: "Moderator Nusrat", email: "moderator2@areafixbd.com", password: demoPassword, area: "Uttara", role: "moderator" },
  ]);

  const authorities = await User.create([
    { name: "Authority - Dhaka North", email: "authority1@areafixbd.com", password: demoPassword, area: "Uttara", role: "authority" },
    { name: "Authority - Dhaka South", email: "authority2@areafixbd.com", password: demoPassword, area: "Jatrabari", role: "authority" },
  ]);

  const normalUserSeed = [
    { name: "Karim Ahmed", area: "Mirpur" },
    { name: "Fatema Begum", area: "Uttara" },
    { name: "Shakib Hasan", area: "Dhanmondi" },
    { name: "Nadia Islam", area: "Gulshan" },
    { name: "Rafiq Khan", area: "Mohammadpur" },
    { name: "Sadia Rahman", area: "Banani" },
    { name: "Tanvir Alam", area: "Badda" },
    { name: "Mim Akter", area: "Jatrabari" },
    { name: "Habib Rahman", area: "Wari" },
    { name: "Ayesha Siddiqua", area: "Tejgaon" },
  ];

  const users = await User.create(
    normalUserSeed.map((u, i) => ({
      name: u.name,
      email: `user${i + 1}@areafixbd.com`,
      password: demoPassword,
      area: u.area,
      role: "user",
      points: Math.floor(Math.random() * 120),
    }))
  );

  console.log("Seeding reports (this creates the bulk of the demo data)...");
  const categoryNames = CATEGORIES.map((c) => c.name);
  const reports = [];

  // Give a few categories a deliberately higher weight so charts/rankings
  // show a realistic, non-uniform distribution rather than flat bars.
  const weightedCategoryPool = [
    ...Array(5).fill("Road Damage"),
    ...Array(4).fill("Waterlogging"),
    ...Array(4).fill("Garbage"),
    ...Array(2).fill("Street Light"),
    ...Array(2).fill("Water Supply"),
    ...Array(2).fill("Drainage"),
    ...Array(2).fill("Traffic"),
    ...Array(1).fill("Noise Pollution"),
    ...Array(1).fill("Safety Issues"),
    ...Array(1).fill("Electricity"),
    ...Array(1).fill("Other"),
  ];

  // Make some areas visibly "worse" than others so area ranking/comparison
  // is meaningful instead of arbitrary.
  const areaWeights = {
    Mirpur: 3,
    Jatrabari: 3,
    Mohammadpur: 2,
    Badda: 2,
    Uttara: 1,
    Dhanmondi: 1,
    Gulshan: 1,
    Banani: 1,
    Wari: 1,
    Tejgaon: 1,
  };
  const weightedAreaPool = areaDocs.flatMap((a) => Array(areaWeights[a.name] || 1).fill(a));

  const TOTAL_REPORTS = 140;

  for (let i = 0; i < TOTAL_REPORTS; i++) {
    const area = pick(weightedAreaPool);
    const category = pick(weightedCategoryPool);
    const severity = pick(SEVERITIES);
    const reporter = pick(users);
    const createdAt = randomDateWithinDays(75); // spread over ~2.5 months so trends have shape

    // Status distribution: skew toward earlier pipeline stages, but give
    // enough "Resolved" ones that resolution-rate math is meaningful.
    const statusRoll = Math.random();
    let status;
    if (statusRoll < 0.18) status = "Reported";
    else if (statusRoll < 0.32) status = "Verified";
    else if (statusRoll < 0.42) status = "Authority Notified";
    else if (statusRoll < 0.55) status = "Work Started";
    else if (statusRoll < 0.9) status = "Resolved";
    else status = "Rejected";

    const verificationStatus =
      status === "Reported" ? "Pending" : status === "Rejected" ? "Rejected" : "Verified";

    const resolvedAt =
      status === "Resolved"
        ? new Date(createdAt.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000)
        : null;

    const report = new Report({
      userId: reporter._id,
      title: pick(REPORT_TEMPLATES[category]),
      description: pick(REPORT_TEMPLATES[category]) + ` — reported in ${area.name}.`,
      category,
      severity,
      area: area.name,
      location: `${area.name}, Dhaka`,
      latitude: jitterCoord(area.latitude),
      longitude: jitterCoord(area.longitude),
      status,
      verificationStatus,
      upvotes: Math.floor(Math.random() * 40),
      resolutionNote: status === "Resolved" ? "Issue addressed by the local authority team." : "",
      resolvedAt,
      createdAt,
      updatedAt: createdAt,
    });

    reports.push(report);
  }

  await Report.insertMany(reports);

  console.log("Seeding a handful of comments and votes for realism...");
  const savedReports = await Report.find({}).limit(40);
  const commentTexts = [
    "Same issue on my street, glad this is finally reported.",
    "This has been going on for weeks, please prioritize.",
    "Confirmed — walked past this yesterday, still not fixed.",
    "Thanks for reporting, tagging the local ward office.",
  ];

  for (const report of savedReports) {
    const numComments = Math.floor(Math.random() * 3);
    for (let c = 0; c < numComments; c++) {
      await Comment.create({
        userId: pick(users)._id,
        reportId: report._id,
        text: pick(commentTexts),
      });
    }
    if (numComments > 0) {
      report.comments = numComments;
      await report.save();
    }

    // A couple of unique votes per report (respecting the unique index)
    const votingUsers = [...users].sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4));
    for (const voter of votingUsers) {
      try {
        await Vote.create({ userId: voter._id, reportId: report._id });
      } catch (e) {
        // duplicate vote from the same user on the same report — ignore, expected occasionally
      }
    }
  }

  console.log("\nSeed complete.\n");
  console.log("=== DEMO ACCOUNTS (all use password: Password123) ===");
  console.log(`Admin:      ${admin.email}`);
  moderators.forEach((m) => console.log(`Moderator:  ${m.email}`));
  authorities.forEach((a) => console.log(`Authority:  ${a.email}`));
  console.log(`Users:      user1@areafixbd.com ... user${normalUserSeed.length}@areafixbd.com`);
  console.log(`\nSeeded ${areaDocs.length} areas, ${CATEGORIES.length} categories, ${reports.length} reports.`);
  console.log("Reminder: this is all demo/seed data for development and testing.\n");

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
