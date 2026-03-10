<script lang="ts" setup>
import type { ApiQuestion } from "../api.ts";
import { type FormSubmission, useTaxonomies } from "../lib.ts";
import LabelQuestion from "./label-question.vue";
import StringQuestion from "./string-question.vue";
import LoadingSpinner from "./loading-spinner.vue";

const emit = defineEmits<{
  (e: "submit", answers: FormSubmission): void;
}>();

const props = defineProps<{
  questions: ApiQuestion[];
  submitLabel: string;
  disabled: boolean;
}>();

const taxonomies = useTaxonomies();

function onSubmit(e: Event) {
  const data = new FormData(e.target as HTMLFormElement);

  const answers: FormSubmission = {};

  for (const question of props.questions) {
    if (question.type === "string") {
      answers[question.id] = data.get(question.id) as string;
    }
    if (question.type === "label") {
      answers[question.id] = data
        .getAll(question.id)
        .map((v) => parseInt(v as string));
    }
  }

  // TODO: check for errors

  emit("submit", answers);
}
</script>

<template>
  <form @submit.prevent="onSubmit" v-if="taxonomies">
    <template v-for="question in questions">
      <StringQuestion v-if="question.type === 'string'" :question="question" />
      <LabelQuestion
        v-if="question.type === 'label'"
        :question="question"
        :taxonomies="taxonomies"
      />
    </template>
    <cluster-layout space="s-1">
      <button type="submit" :disabled="disabled">
        <cluster-layout align="center" space="s-2">
          <LoadingSpinner v-if="disabled" />
          {{ submitLabel }}
        </cluster-layout>
      </button>
    </cluster-layout>
  </form>
</template>
