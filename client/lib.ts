import { computed, onMounted, onUnmounted, ref, watchEffect } from "vue";
import {
  apiClient,
  type ApiEventDetails,
  type ApiProfile,
  type ApiTaxonomy,
} from "./api.ts";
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
  profile: null, // TODO: should be "record"
});

// TODO: should this use onMounted ??
export function fetchAuth() {
  auth.value.loaded = false;
  const prom = apiClient.getSelf().then((profile) => {
    auth.value.profile = profile;
    auth.value.loaded = true;
    auth.value.loading = null;
  });
  auth.value.loading = prom;
  return prom;
}

export function useAuth() {
  if (!auth.value.loaded && !auth.value.loading) {
    fetchAuth();
  }
  return auth;
}

export type FormSubmission = Record<string, string | number[]>;

const taxonomies = ref<ApiTaxonomy[] | null>(null);

export async function _fetchTaxonomies() {
  if (taxonomies.value) return;
  taxonomies.value = await apiClient.getTaxonomies();
}

export function useTaxonomies() {
  onMounted(() => _fetchTaxonomies());
  return taxonomies;
}

export function getLabel(taxonomy: number, label: number) {
  return (
    taxonomies.value
      ?.find((t) => t.id === taxonomy)
      ?.labels.find((l) => l.id === label) ?? null
  );
}

export const FALLBACK_AVATAR = "#";

export function usePeriodic(interval: number, block: () => any) {
  const timer = ref();

  onMounted(() => {
    timer.value = setInterval(() => block(), interval);
  });
  onUnmounted(() => {
    if (timer.value) clearInterval(timer.value);
  });
}

export function useEventDetails(getSlug: () => string | null) {
  const details = ref<ApiEventDetails | null>(null);

  async function fetchDetails() {
    const id = getSlug();
    details.value = id ? await apiClient.getEvent(id) : null;
  }

  watchEffect(() => fetchDetails());

  return { details, fetchDetails };
}

export function parseHashParams(route: { hash?: string }) {
  try {
    if (!route.hash) return null;
    return new URLSearchParams(route.hash.slice(1));
  } catch {
    return null;
  }
}

export function useInteger(fn: () => string | number | undefined) {
  return computed(() => {
    const value = fn();
    if (typeof value === "string") return parseInt(value);
    if (typeof value === "number") return value;
    return undefined;
    // return typeof value === "string" ? parseInt(value) : value;
  });
}

export function getOrInsert<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
  if (!map.has(key)) {
    map.set(key, defaultValue);
  }
  return map.get(key)!;
}

export function setupTracking(src: string, id: string) {
  const script = document.createElement("script");
  script.setAttribute("defer", "defer");
  script.setAttribute("src", src);
  script.dataset.websiteId = id;
  document.body.append(script);
}

export function useCounter(from: Date, to: Date, step: number) {
  let current = ref(from.getTime());
  let timer = ref();

  function tick() {
    console.log("tick", current.value);

    current.value = Math.min(to.getTime(), current.value + step);

    if (current.value >= to.getTime()) {
      if (timer.value) clearInterval(timer.value);
    }
  }

  onMounted(() => {
    if (timer.value) clearInterval(timer.value);
    timer.value = setInterval(tick, 1_000);
  });

  onUnmounted(() => {
    if (timer.value) clearInterval(timer.value);
    timer.value = undefined;
  });

  return computed(() => new Date(current.value));
}
