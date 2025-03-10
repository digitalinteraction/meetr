<script lang="ts" setup>
import { computed } from "vue";
import { ApiEventAttendee, ApiEventDetails } from "../api.ts";
import { useTaxonomies } from "../lib.ts";

const props = defineProps<{
  details: ApiEventDetails;
  profile: ApiEventAttendee;
}>();

const questions = computed(() => {
  if (!props.details) return [];
  const qs: string[] = props.details.event.metadata?.profile_fields ?? [];
  return qs
    .map((name) => props.details.event.questions.find((q) => q.id === name)!)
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
</script>

<template>
  <dl>
    <template v-for="question in questions" class="flow">
      <dt>{{ question.label }}</dt>

      <!-- text-based questions -->
      <dd v-if="question.type === 'string'">
        {{ profile.answers[question.id] }}
      </dd>

      <!-- taxonomy-based questions -->
      <dd v-if="question.type === 'label'">
        <cluster-layout space="s-1">
          <span v-for="id in profile.answers[question.id]" class="inlineLabel">
            {{ getLabel(question.taxonomy_id, id)?.name }}
          </span>
        </cluster-layout>
      </dd>
    </template>
  </dl>
</template>
