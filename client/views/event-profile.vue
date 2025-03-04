<script lang="ts" setup>
import { computed, ref, watchEffect } from "vue";
import MainLayout from "../components/main-layout.vue";
import { apiClient, ApiEventDetails } from "../api.ts";
import {
  FALLBACK_AVATAR,
  fetchAuth,
  useAuth,
  useI18n,
  useTaxonomies,
} from "../lib.ts";
import Icon from "../components/icon.vue";
import SvgIcon from "../components/svg-icon.vue";

const props = defineProps<{ event_slug: string; user_id: string | number }>();

const details = ref<ApiEventDetails | null>(null);

const profile = computed(() => {
  if (!details.value) return null;
  return details.value.attendees.find(
    (a) => `${a.user_id}` === `${props.user_id}`,
  );
});

const altText = computed(() => `Profile picture for ${profile.value?.name}`);

watchEffect(async () => {
  await fetchDetails();
});

async function fetchDetails() {
  details.value = await apiClient.getEvent(props.event_slug);
}

const questions = computed(() => {
  if (!details.value) return [];
  const qs: string[] = details.value.event.metadata?.profile_fields ?? [];
  return qs
    .map((name) => details.value?.event.questions.find((q) => q.id === name)!)
    .filter((q) => q);
});

const taxonomies = useTaxonomies();

function getLabel(taxonomy: number, label: number) {
  return (
    taxonomies.value
      ?.find((t) => t.id === taxonomy)
      ?.labels.find((l) => l.id === label) ?? null
  );
}

const auth = useAuth();

const connection = computed(() => {
  if (!auth.value.profile || !details.value || !profile.value) return null;

  for (const attendee of details.value.connections) {
    if (attendee.user_id === profile.value.user_id) continue;
    if (attendee.kind === "met") return "met";
    if (attendee.kind === "interest") return "interest";
  }
  return "none";
});

const text = useI18n();

async function onAdd() {
  await setInterest(true);
}

async function onRemove() {
  await setInterest(false);
}

async function setInterest(interest: boolean) {
  if (!profile.value) return;
  await apiClient.setInterest(profile.value.user_id, interest);
  fetchAuth();
  await fetchDetails();
}

const eventRoute = computed(() => ({
  name: "event",
  params: { event_slug: props.event_slug },
}));
</script>

<template>
  <MainLayout v-if="auth.profile && profile">
    <stack-layout>
      <p>
        <RouterLink :to="eventRoute">
          <icon-layout space="s-3">
            <SvgIcon name="left" />
            <span>{{ text("event_profile.back") }}</span>
          </icon-layout>
        </RouterLink>
      </p>
      <center-layout max="360px">
        <frame-layout ratio="1:1">
          <img
            class="eventProfile-avatar"
            :src="profile.avatar_url ?? FALLBACK_AVATAR"
            :alt="altText"
          />
        </frame-layout>
      </center-layout>

      <section class="flow">
        <h1 class="eventProfile-name">{{ profile.name }}</h1>
        <p class="eventProfile-role">{{ profile.role }}</p>
        <p class="eventProfile-bio">{{ profile.bio }}</p>
      </section>

      <section class="flow">
        <dl>
          <template v-for="question in questions" class="flow">
            <dt>{{ question.label }}</dt>
            <dd v-if="question.type === 'string'">
              {{ profile.answers[question.id] }}
            </dd>
            <dd v-if="question.type === 'label'">
              <cluster-layout space="s-1">
                <span
                  v-for="id in profile.answers[question.id]"
                  class="inlineLabel"
                >
                  {{ getLabel(question.taxonomy_id, id)?.name }}
                </span>
              </cluster-layout>
            </dd>
          </template>
        </dl>
      </section>

      <section class="flow">
        <stack-layout>
          <button v-if="connection === 'none'" @click="onAdd">
            {{ text("event_profile.add_action") }}
          </button>
          <button v-if="connection === 'interest'" @click="onRemove">
            {{ text("event_profile.remove_action") }}
          </button>
        </stack-layout>
      </section>
    </stack-layout>
  </MainLayout>
</template>

<style>
.eventProfile-name {
}
.eventProfile-role {
}
.eventProfile-avatar {
  border-radius: 50%;
}

.inlineLabel {
  background-color: var(--highlight);
  padding: 0 0.4em;
  border-radius: 0.3em;
  font-style: italic;
}
</style>
