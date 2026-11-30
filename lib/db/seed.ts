import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { articles } from "./schema";

// Runs outside Next.js, so load .env.local ourselves (same as drizzle.config.ts).
config({ path: ".env.local" });

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  throw new Error("DATABASE_URL_UNPOOLED is not set (check .env.local)");
}

const pool = new Pool({ connectionString: url });
const db = drizzle(pool);

// This script TRUNCATEs articles. Only run it against an explicitly approved host
// (set SEED_ALLOWED_HOST in .env.local to your dev branch's hostname).
const targetHost = new URL(url).hostname;
if (process.env.SEED_ALLOWED_HOST !== targetHost) {
  throw new Error(
    `Refusing to seed ${targetHost}. If this is a disposable dev branch, set SEED_ALLOWED_HOST=${targetHost}`,
  );
}

const SEED_COUNT = 25;

/** Each title matches its content; the seed cycles through these. */
const SAMPLE_ARTICLES = [
  {
    title: "Debugging JavaScript by Making the Bug Feel Safe",
    content:
      "*Sometimes I think the best way to debug JavaScript is to pretend the bug is shy.*\nI whisper `console.log` into its ear and if it doesn't blush I add more `console.log`.\nIf it still won't blush, I rename the file and call it \"ancient wisdom.md\" and hope for the best.",
  },
  {
    title: "Is a Slow Website Still a Problem if Nobody Notices?",
    content:
      "**If a website loads slowly in the forest and no one's there to notice, is it still a performance problem?**\nI like to leave a `TODO: optimize` comment so future me has something to feel guilty about.\nOne day we'll invent a framework that fixes itself, and then we'll all feel obsolete and oddly relieved.",
  },
  {
    title: "AI as a Librarian Who Rewrites Your Code as Haiku",
    content:
      "Sometimes I imagine AI as a polite librarian that keeps rearranging your code into mysterious haikus.\nIt writes tests, then writes more tests for the tests, then asks me where it left my keys.\nI rewarded it with a coffee emoji and it returned my `null` reference with a sonnet.",
  },
  {
    title: "CSS: The Quiet Conspiracy Between div and float",
    content:
      'I like to think of CSS as a quiet conspiracy between `div`s and `float`.\nWhen they get together they whisper, "let\'s be unpredictable today," and the layout obliges.\nIf you catch them plotting, throw a `grid` at them and walk away slowly.',
  },
  {
    title: "The Spiritual Joy of a Clean npm install",
    content:
      "There is nothing more spiritual than finally getting `npm install` to finish without errors.\nFor a moment you stand at the terminal and gaze into the dependency graph like it's a small, compliant cosmos.\nThen some transitive package updates and the quiet cosmos becomes chaos again.",
  },
  {
    title: "Commit Messages Should Read Like Fortune Cookies",
    content:
      '*A good commit message is like a fortune cookie: concise, mysterious, and slightly optimistic.*\nI once wrote "fix stuff" and the repo forgave me because the tests passed.\nAt the release party we all toasted with empty energy drink cans and the CI kept humming like a lullaby.',
  },
  {
    title: "Refactoring With AI and the Force",
    content:
      'When AI suggests a refactor, I nod like a Jedi and say "use the Force."\nThen I open the PR and watch the humans argue about semicolons.\nIf the argument ends in a 2–1 vote and a bike-shedding session, progress has been made.',
  },
  {
    title: "The Best Time to Deploy Is After You Go Home",
    content:
      'The best time to deploy is always after you\'ve gone home, fed your plants, and forgotten that you deployed.\nIf something goes wrong, call it a "surprise feature" and add it to the changelog under `enhancement`.\nEventually your users will love it, or you\'ll rename it to "beta until further notice."',
  },
  {
    title: "Whiteboard Architecture: A Case for the Smiley Microservice",
    content:
      "I entered a room once and the whiteboard asked for my opinion on the architecture.\nI drew a smiley face and wrote `microservices` under it because the smiley was clearly decoupled.\nThe next sprint we replaced the smiley with a service and everything worked *but* the coffee machine stopped responding.",
  },
  {
    title: "If Code Is Poetry, React Is Free Verse",
    content:
      "If code is poetry, then React is free verse and TypeScript is the editor who insists on footnotes.\nI like writing components that are tiny, honest, and slightly apologetic.\nWhen they render, they clap politely and the browser pretends it wasn't moved to tears.",
  },
];

/**
 * Ensures a user_profiles row exists for every Neon Auth user and returns the
 * (non-deleted) profile UUIDs, which are what articles.author_id references.
 * Existing profiles are reused, never overwritten or deleted.
 */
async function seedProfiles(): Promise<string[]> {
  // No try/catch: a permissions or connection error must stop the seed.
  const { rows: authUsers } = await pool.query<{
    id: string;
    name: string | null;
    image: string | null;
  }>('SELECT id, name, image FROM neon_auth."user" ORDER BY "createdAt"');
  if (authUsers.length === 0) {
    throw new Error(
      "No Neon Auth users on this branch. Sign up a user first, then re-run the seed.",
    );
  }

  for (const user of authUsers) {
    await pool.query(
      `INSERT INTO user_profiles (auth_id, display_name, avatar_url)
       VALUES ($1, $2, $3) ON CONFLICT (auth_id) DO NOTHING`,
      [user.id, user.name, user.image],
    );
  }

  const { rows } = await pool.query<{ id: string }>(
    "SELECT id FROM user_profiles WHERE auth_id = ANY($1) AND deleted_at IS NULL",
    [authUsers.map((u) => u.id)],
  );
  if (rows.length === 0) {
    throw new Error("No active profiles to attach articles to.");
  }
  return rows.map((r) => r.id);
}

async function main() {
  try {
    console.log("🌱 Starting DB seed...");

    // Profiles first: if there are no Neon Auth users this throws BEFORE anything is deleted.
    console.log("🔎 Creating profiles from Neon Auth users...");
    const ids = await seedProfiles();
    console.log(`👥 Using ${ids.length} author profile(s)`);

    console.log("🧹 Truncating articles and restarting identity (profiles are kept)...");
    // TRUNCATE + RESTART IDENTITY resets the sequence. No CASCADE and no profiles:
    // profile data is never deleted by the seed.
    await pool.query("TRUNCATE TABLE articles RESTART IDENTITY;");

    console.log("🍩 Inserting articles...");
    // Cycle through the sample set so every title matches its content. About 1 in 5 is a
    // draft so draft visibility can be tested. Slugs are deterministic and unique.
    await db.insert(articles).values(
      Array.from({ length: SEED_COUNT }, (_, i) => {
        const sample = SAMPLE_ARTICLES[i % SAMPLE_ARTICLES.length];
        return {
          title: sample.title,
          content: sample.content,
          slug: `article-${i + 1}`,
          authorId: ids[i % ids.length],
          published: i % 5 !== 4,
        };
      }),
    );

    console.log(`✅ Inserted ${SEED_COUNT} article(s) into the database\n`);

    // Ensure the articles sequence is synced to the current MAX(id). This is a
    // safety measure in case the DB was imported or mutated in a way that left
    // the sequence behind the table's max value.
    try {
      await pool.query(
        `SELECT setval(pg_get_serial_sequence('articles','id'), COALESCE((SELECT MAX(id) FROM articles), 1), true);`,
      );
      console.log("✅ Sequence synced after seeding");
    } catch (err) {
      console.warn("⚠️ Failed to sync articles sequence after seeding:", err);
    }
  } catch (err) {
    console.error("💥 Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();
