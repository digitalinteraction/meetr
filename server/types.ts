import type { UserRecord } from "./database.ts";

export type DatabaseMetadata = Record<string, any>;

export interface StringQuestionRecord {
  type: "string";
  id: string;
  label: string;
  hint?: string;
}

export interface LabelQuestionRecord {
  type: "label";
  taxonomy_id: number;
  multiple: boolean;
  id: string;
  label: string;
  hint?: string;
}

export type QuestionRecord = StringQuestionRecord | LabelQuestionRecord;

// Join of users + attendance
export interface EventAttendee {
  user_id: number;
  avatar_url: string | null;
  name: string;
  role: string;
  bio: string;
  answers: Record<string, unknown>;
}
