import { appConfig } from "./config.ts";
import type { FormSubmission } from "./lib.ts";

export interface ApiInfo {
  message: "ok";
  meta: {
    name: string;
    version: string;
  };
}

export type ApiMetadata = Record<string, any>;

export interface ApiStringQuestion {
  type: "string";
  id: string;
  label: string;
  hint?: string;
}

export interface ApiLabelQuestion {
  type: "label";
  taxonomy_id: number;
  multiple: boolean;
  id: string;
  label: string;
  hint?: string;
}

export type ApiQuestion = ApiStringQuestion | ApiLabelQuestion;

export interface ApiEvent {
  id: number;
  created: string;
  slug: string;
  hero_url: string;
  name: string;
  location: string;
  organiser: string;
  content: string;
  questions: ApiQuestion[];
  start_time: string | null;
  end_time: string | null;

  metadata: ApiMetadata;
}

export interface ApiMetUser {
  id: number;
  created: string;
  email: string;
  avatar_url: string | null;
  name: string;
  role: string;
  bio: string;
  match_token: string;
}

// export interface ApiAttendance {
//   id: number;
//   created: string;
//   user_id: number;
//   event_id: number;
//   answers: Record<string, any>;
// }

export interface ApiEventAttendee {
  user_id: number;
  avatar_url: string | null;
  name: string;
  role: string;
  bio: string;
  answers: Record<string, unknown>;
}

export interface ApiConnection {
  id: number;
  created: string;
  user_id: number;
  target_id: number;
  kind: "interest" | "met";
  metadata: ApiMetadata;
}

export interface ApiEventDetails {
  event: ApiEvent;
  attendees: ApiEventAttendee[];
  connections: ApiConnection[];
  profile: ApiEventAttendee | null;
  met: ApiMetUser[];
}

export interface ApiUser {
  id: number;
  created: string;
  email: string;
  avatar_url: string | null;
  name: string; // full_name ???
  role: string; // job_title | subtitle ???
  bio: string;
}

export interface ApiProfile {
  user: ApiUser;
  events: ApiEvent[];
  connections: ApiConnection[];
  matchToken: string;
}

export interface ApiLabel {
  id: number;
  created: string;
  name: string;
  icon: string | null;
}

export interface ApiTaxonomy {
  id: number;
  created: string;
  name: string;
  icon: string | null;
  labels: ApiLabel[];
}

export interface ApiDashInfo {
  event: ApiEvent;
  attendees: ApiEventAttendee[];
  connections: ApiConnection[];
}

export interface ApiClientInit {
  bearerToken?: string;
  credentials?: RequestCredentials;
}

export class ApiError {
  code;
  constructor(code: string) {
    this.code = code;
  }

  static async from(response: Response) {
    const text = await response.text();
    if (text) return new ApiError(text);
    if (response.status === 401) return new ApiError("unauthorized");
    if (response.status === 404) return new ApiError("not_found");
    if (response.status === 500) return new ApiError("internal_server_error");
    return new ApiError("unknown");
  }
}

export class ApiClient {
  url: URL;
  bearerToken?: string;
  credentials?: RequestCredentials;

  constructor(url: string | URL, init: ApiClientInit = {}) {
    this.url = new URL(url);
    this.bearerToken = init.bearerToken;
    this.credentials = init.credentials;
  }

  endpoint(url: string | URL): URL {
    if (typeof url === "string" && url.startsWith("/")) {
      throw new TypeError("ApiClient endpoints must not start with '/'");
    }
    return new URL(url, this.url);
  }

  fetch(input: string | URL, init: RequestInit = {}) {
    if (this.credentials) {
      init.credentials = this.credentials;
    }
    const request = new Request(this.endpoint(input), init);
    if (this.bearerToken) {
      request.headers.set("Authorization", `Bearer ${this.bearerToken}`);
    }
    return fetch(request);
  }

  jsonBody(input: any) {
    return {
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    } as const;
  }

  async getInfo(): Promise<ApiInfo | null> {
    const res = await this.fetch(".");
    return res.ok ? res.json() : null;
  }

  async getContent(slug: string): Promise<string | null> {
    const res = await this.fetch(`content/${slug}`);
    return res.ok ? res.text() : null;
  }

  async getEvent(slugOrId: string | number): Promise<ApiEventDetails | null> {
    const res = await this.fetch(`events/${slugOrId}`);
    return res.ok ? res.json() : null;
  }

  async getSelf(): Promise<ApiProfile | null> {
    const res = await this.fetch("users/me");
    return res.ok ? res.json() : null;
  }

  async register(data: FormData): Promise<ApiUser | ApiError> {
    const res = await this.fetch("users/register", {
      method: "POST",
      body: data,
    });
    return res.ok ? res.json() : ApiError.from(res);
  }

  async updateProfile(data: FormData): Promise<ApiUser | ApiError> {
    const res = await this.fetch("users/me", {
      method: "PATCH",
      body: data,
    });
    return res.ok ? res.json() : ApiError.from(res);
  }

  async login(body: FormData): Promise<boolean> {
    const res = await this.fetch("users/login", { method: "POST", body });
    return res.ok;
  }

  async logout(): Promise<boolean> {
    const res = await this.fetch("users/logout", { method: "POST" });
    return res.ok;
  }

  /** @param {FormData} body with "emailAddress" */
  async forgot(body: FormData) {
    const res = await this.fetch("users/forgot", { method: "POST", body });
    return res.ok;
  }

  /** @param {FormData} body with "emailAddress", "token", "password" */
  async reset(body: FormData) {
    const res = await this.fetch("users/reset", { method: "POST", body });
    return res.ok;
  }

  async getTaxonomies(): Promise<ApiTaxonomy[] | null> {
    const res = await this.fetch("taxonomies");
    return res.ok ? res.json() : null;
  }

  async attend(slug: string, answers: FormSubmission): Promise<boolean> {
    const res = await this.fetch(`events/${slug}/attendance`, {
      method: "POST",
      body: JSON.stringify(answers),
      headers: { "Content-Type": "application/json" },
    });
    return res.ok;
  }

  async setInterest(userId: number, interested: boolean): Promise<boolean> {
    const res = await this.fetch(`users/${userId}/interest`, {
      method: interested ? "POST" : "DELETE",
    });
    return res.ok;
  }

  streamUserEvents() {
    return new JsonEventSource<ApiUserEventMap>(this.endpoint("users/events"), {
      withCredentials: true,
    });
  }

  async sendUserEvent(token: string, event: any): Promise<void> {
    await this.fetch(`users/${token}/events`, {
      method: "POST",
      ...this.jsonBody(event),
    });
  }

  async match(token: string) {
    const res = await this.fetch("match", {
      method: "POST",
      ...this.jsonBody({ token }),
    });
    return res.ok;
  }

  async dashboard(event: string, token: string) {
    const res = await this.fetch(`events/${event}/dashboard`, {
      headers: {
        Authorization: "meetr-dash " + token,
      },
    });
    return res.ok ? res.json() : ApiError.from(res);
  }
}

export const apiClient = new ApiClient(appConfig.SERVER_URL, {
  credentials: "include",
});

export type ApiUserEvent<T extends keyof ApiUserEventMap> =
  ApiUserEventMap[T] & { kind: T };

export type ApiUserEventMap = {
  join: { token: string; id: number };
  ping: {};
  match: {};
  confirm: { value: boolean };
};

export class JsonEventSource<
  T extends Record<string, unknown> = any,
> extends EventSource {
  addJsonListener<K extends keyof T>(event: K, listener: (arg: T[K]) => void) {
    this.addEventListener(event as string, (event) => {
      try {
        listener(JSON.parse(event.data));
      } catch (error) {
        console.error("JsonEventSource error", error);
      }
    });
  }
}
