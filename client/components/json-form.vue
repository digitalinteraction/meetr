<script lang="ts" setup>
import { ApiQuestion } from "../api.ts";
import { FormSubmission, useTaxonomies } from "../lib.ts";
import LabelQuestion from "./label-question.vue";
import StringQuestion from "./string-question.vue";

const emit = defineEmits<{
  (e: "submit", answers: FormSubmission): void;
}>();

const props = defineProps<{ questions: ApiQuestion[]; submitLabel: string }>();

const taxonomies = useTaxonomies();

function onSubmit(e: Event) {
  const data = new FormData(e.target as HTMLFormElement);

  console.log(data);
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
      <button type="submit">
        {{ submitLabel }}
      </button>
    </cluster-layout>
  </form>
</template>
