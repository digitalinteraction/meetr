<script lang="ts" setup>
import { computed } from "vue";
import { type RouteLocationRaw } from "vue-router";

import { type ApiEvent, type ApiEventAttendee } from "../api.ts";
import PersonRow from "./person-row.vue";
import SimpleIcon from "./simple-icon.vue";
import { getLabel, useTaxonomies } from "../lib.ts";

const props = defineProps<{
  profile: ApiEventAttendee;
  event: ApiEvent;
  to: RouteLocationRaw;
}>();

const taxonomies = useTaxonomies();

const subtitle = computed(() => {
  if (!taxonomies.value) return null;

  const id = props.event.metadata?.overview_field;
  if (typeof id !== "string") return undefined;

  const question = props.event.questions.find((q) => q.id === id);
  const answer = props.profile.answers[id];
  if (!answer || !question) return undefined;

  return question.type === "label"
    ? (answer as number[])
        .map((i) => getLabel(question.taxonomy_id, i)?.name!)
        .filter((v) => v)
    : (answer as string);
});
</script>

<template>
  <RouterLink class="profileRow" :to="to">
    <PersonRow
      :title="profile.name"
      :subtitle="subtitle || profile.role"
      :avatar="profile.avatar_url"
    >
      <template #after>
        <SimpleIcon name="right" label="" />
      </template>
    </PersonRow>
  </RouterLink>
</template>
