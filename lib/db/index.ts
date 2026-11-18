import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { env } from "@/env";

import * as schema from "./schema";

// App queries use the pooled connection; migrations use the unpooled one.
export const db = drizzle(neon(env.DATABASE_URL), { schema });
