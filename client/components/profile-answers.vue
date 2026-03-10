<script lang="ts" setup>
import { computed } from "vue";
import { type ApiEventAttendee, type ApiEventDetails } from "../api.ts";
import { getLabel } from "../lib.ts";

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
