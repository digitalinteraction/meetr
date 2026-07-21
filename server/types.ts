export type DatabaseMetadata = Record<string, any>;

export interface TaxonomyRecord {
  id: number;
  created: Date;
  name: string;
  icon: string | null;
}

export interface LabelRecord {
  id: number;
  created: Date;
  name: string;
  icon: string | null;
  taxonomy_id: number;
}

export interface UserRecord {
  id: number;
  created: Date;
  email: string;
  avatar_url: string | null;
  name: string; // full_name ???
  role: string; // job_title | subtitle ???
  bio: string;
  match_token: string;

  password: string;
}

// export type UserRecordWithPassword = UserRecord & {
//   password: string;
// };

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

export interface EventRecord {
  id: number;
  created: Date;
  slug: string;
  hero_url: string;
  name: string;
  location: string;
  organiser: string;
  content: string;
  questions: QuestionRecord[];

  metadata: DatabaseMetadata;

  start_time: Date | null;
  end_time: Date | null;
}

export interface EventLabelRecord {
  id: number;
  created: Date;
  event_id: number;
  label_id: number;
}

export interface AttendanceRecord {
  id: number;
  created: Date;
  user_id: number;
  event_id: number;
  answers: Record<string, unknown>;
}

export interface ConnectionRecord {
  id: number;
  created: Date;
  user_id: number;
  target_id: number;
  kind: "interest" | "met";
  metadata: DatabaseMetadata;
  event_id: number | null;
}

// Join of users + attendance
export interface EventAttendee {
  user_id: number;
  avatar_url: string | null;
  name: string;
  role: string;
  bio: string;
  answers: Record<string, unknown>;
}
