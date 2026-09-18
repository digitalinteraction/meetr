import { PostgresJsClient, Structure, Table } from "gruber";
import postgres from "postgres";
import type { DatabaseMetadata, QuestionRecord } from "./types.ts";

export function getPostgresClient(url: URL) {
  const sql = postgres(url.toString());
  return new PostgresJsClient(sql as any);
}

export interface TaxonomyRecord {
  id: number;
  created: Date;
  name: string;
  icon: string | null;
}

export const Taxonomies = Table.define<TaxonomyRecord>("taxonomies", {
  id: Structure.number(),
  created: Structure.date(),
  name: Structure.string(),
  icon: Structure.nullable(Structure.string()),
});

export interface LabelRecord {
  id: number;
  created: Date;
  name: string;
  icon: string | null;
  taxonomy_id: number;
}

export const Labels = Table.define<LabelRecord>("labels", {
  id: Structure.number(),
  created: Structure.date(),
  name: Structure.string(),
  icon: Structure.nullable(Structure.string()),
  taxonomy_id: Structure.number(),
});

export const safeUserColumns = [
  "id",
  "created",
  "email",
  "avatar_url",
  "name",
  "bio",
  "pronouns",
] as const;

export interface UserRecord {
  id: number;
  created: Date;
  email: string;
  avatar_url: string | null;
  name: string;
  bio: string;
  match_token: string;
  password: string;
  pronouns: string;
}

export const Users = Table.define<UserRecord>("users", {
  id: Structure.number(),
  created: Structure.date(),
  email: Structure.string(),
  avatar_url: Structure.nullable(Structure.string()),
  name: Structure.string(),
  bio: Structure.string(),
  match_token: Structure.string(),
  password: Structure.string(),
  pronouns: Structure.string(),
});

export const StringQuestion = Structure.object({
  type: Structure.literal("string"),
  id: Structure.string(),
  label: Structure.string(),
  hint: Structure.optional(Structure.string()),
});
export const LabelQuestion = Structure.object({
  type: Structure.literal("label"),
  id: Structure.string(),
  label: Structure.string(),
  hint: Structure.optional(Structure.string()),

  taxonomy_id: Structure.number(),
  multiple: Structure.boolean(),
});

export interface EventRecord {
  id: number;
  created: Date;
  slug: string;
  name: string;
  location: string;
  organiser: string;
  content: string;
  questions: QuestionRecord[];

  metadata: DatabaseMetadata;

  start_time: Date | null;
  end_time: Date | null;
}

export const Events = Table.define<EventRecord>("events", {
  id: Structure.number(),
  created: Structure.date(),
  slug: Structure.string(),
  name: Structure.string(),
  location: Structure.string(),
  organiser: Structure.string(),
  content: Structure.string(),
  questions: Structure.array(Structure.union([StringQuestion, LabelQuestion])),
  metadata: Structure.any(),
  start_time: Structure.nullable(Structure.date()),
  end_time: Structure.nullable(Structure.date()),
});

export interface EventLabelRecord {
  id: number;
  created: Date;
  event_id: number;
  label_id: number;
}

export const EventLabels = Table.define<EventLabelRecord>("event_labels", {
  id: Structure.number(),
  created: Structure.date(),
  event_id: Structure.number(),
  label_id: Structure.number(),
});

export interface EventProfileRecord {
  id: number;
  created: Date;
  user_id: number;
  event_id: number;
  answers: Record<string, unknown>;
}

export const EventProfiles = Table.define<EventProfileRecord>(
  "event_profiles",
  {
    id: Structure.number(),
    created: Structure.date(),
    event_id: Structure.number(),
    user_id: Structure.number(),
    answers: Structure.any(),
  },
);

export interface ConnectionRecord {
  id: number;
  created: Date;
  user_id: number;
  target_id: number;
  kind: "interest" | "met";
  metadata: DatabaseMetadata;
  event_id: number | null;

  notes: string | null;
}

export const Connections = Table.define<ConnectionRecord>("connections", {
  id: Structure.number(),
  created: Structure.date(),
  user_id: Structure.number(),
  target_id: Structure.number(),
  kind: Structure.union([
    Structure.literal("interest"),
    Structure.literal("met"),
  ]),
  metadata: Structure.any(),
  event_id: Structure.number(),
  notes: Structure.nullable(Structure.string()),
});

export interface UserLinkRecord {
  id: number;
  created: Date;
  value: string;
  order: number;
  user_id: number;
}

export const UserLinks = Table.define<UserLinkRecord>("user_links", {
  id: Structure.number(),
  created: Structure.date(),
  value: Structure.string(),
  order: Structure.number(),
  user_id: Structure.number(),
});

export interface ProfileLinkRecord {
  id: number;
  created: Date;
  profile_id: number;
  link_id: number;
}

export const ProfileLinks = Table.define<ProfileLinkRecord>(
  "event_profile_links",
  {
    id: Structure.number(),
    created: Structure.date(),
    profile_id: Structure.number(),
    link_id: Structure.number(),
  },
);
