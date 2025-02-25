import { onMounted, ref } from "vue";
import { apiClient, ApiProfile, ApiTaxonomy } from "./api.ts";
import dev from "./i18n/dev.json" with { type: "json" };
import en from "./i18n/en.json" with { type: "json" };

function dotGet(target: any, key: string | string[]): any {
  if (!target) return undefined;
  if (typeof key === "string") return dotGet(target, key.split("."));
  if (!Array.isArray(key)) throw new TypeError("invalid key");
  const [head, ...rest] = key;
  if (rest.length === 0) return target[head];
  else return dotGet(target[head], rest);
}

const languages = { en, dev };

export type Locale = keyof typeof languages;
export const locale = ref<Locale>("en");

export function useI18n(namespace?: string) {
  const prefix = namespace ? `${namespace}.` : "";
  return (key: string) => dotGet(languages[locale.value], prefix + key);
}

// const user = ref<ApiUser | null >(null);
export interface ApiAuth {
  loaded: boolean;
  loading: Promise<any> | null;
  profile: ApiProfile | null;
}
export const auth = ref<ApiAuth>({
  loaded: false,
  loading: null,
  profile: null,
});

// TODO: should this use onMounted ??
export function fetchAuth() {
  auth.value.loaded = false;
  auth.value.loading = apiClient.getSelf().then((profile) => {
    auth.value.profile = profile;
    auth.value.loaded = true;
    auth.value.loading = null;
  });
}

export function useAuth() {
  if (!auth.value.loaded && !auth.value.loading) {
    fetchAuth();
  }
  return auth;
}

export interface StringFormAnswer {
  type: "string";
  // id: string;
  value: string;
}

export interface LabelFormAnswer {
  type: "label";
  // id: string;
  taxonomy_id: number;
  value: number[];
}

export type FormAnswer = StringFormAnswer | LabelFormAnswer;

export type FormSubmission = Record<string, FormAnswer | undefined>;

const taxonomies = ref<ApiTaxonomy[] | null>(null);

export function useTaxonomies() {
  onMounted(async () => {
    if (taxonomies.value) return;
    taxonomies.value = await apiClient.getTaxonomies();
  });

  return taxonomies;
}
