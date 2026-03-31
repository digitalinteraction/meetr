<script lang="ts" setup>
import { computed, ref } from "vue";
import { apiClient, type ApiEvent } from "../api.ts";
import { type FormSubmission, useI18n } from "../lib.ts";
import JsonForm from "./json-form.vue";

const props = defineProps<{ event: ApiEvent }>();
const emit = defineEmits<{
  (e: "submit"): void;
}>();

const text = useI18n("attend_event");

const formState = ref<"input" | "working">("input");
const isDisabled = computed(() => formState.value === "working");

async function onSubmit(answers: FormSubmission) {
  formState.value = "working";

  const success = await apiClient.attend(props.event.slug, answers);
  if (!success) alert("Something went wrong");
  else emit("submit");

  formState.value = "input";
}
</script>

<template>
  <stack-layout>
    <section class="flow">
      <h1>{{ text("title") }}</h1>
      <p>{{ text("text") }}</p>
    </section>
    <JsonForm
      :questions="event.questions"
      @submit="onSubmit"
      :submit-label="text('submit_action')"
      :disabled="isDisabled"
    />
  </stack-layout>
</template>
