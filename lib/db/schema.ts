import { boolean, index, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { mode: "string", withTimezone: true });

// Application-owned profile. `authId` is the Neon Auth user id, stored as text
// (neon_auth.user.id is a uuid, so SQL comparisons need `u.id::text`). It is not a
// DB foreign key because neon_auth is managed by Neon; the link is app-managed.
// Profiles are created after sign-in/sign-up (app/actions/profile.ts) and lazily on
// the first article write (requireProfile in app/actions/articles.ts).
export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  authId: text("auth_id").notNull().unique(),
  displayName: text("display_name"),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  // Set when the account is deleted; personal fields are nulled (anonymized).
  deletedAt: timestamptz("deleted_at"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  updatedAt: timestamptz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date().toISOString()),
});

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    content: text("content").notNull(),
    imageUrl: text("image_url"),
    published: boolean("published").notNull().default(false),
    // RESTRICT: profiles are anonymized rather than deleted, so articles keep an author.
    authorId: uuid("author_id")
      .notNull()
      .references(() => userProfiles.id, { onDelete: "restrict" }),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date().toISOString()),
  },
  // Postgres does not index FK columns automatically.
  (table) => [index("articles_author_id_idx").on(table.authorId)],
);

export type UserProfile = typeof userProfiles.$inferSelect;
export type NewUserProfile = typeof userProfiles.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
