<script lang="ts" setup>
import { ApiEvent } from "../api.ts";
import { FormSubmission, useI18n } from "../lib.ts";
import Debug from "./debug.vue";
import JsonForm from "./json-form.vue";
defineProps<{ event: ApiEvent }>();

const text = useI18n("attend_event");

function onSubmit(answers: FormSubmission) {
  // ...
}
</script>

<template>
  <p>{{ text("text") }}</p>
  <Debug :value="event" label="Event" />
  <JsonForm
    :questions="event.questions"
    @submit="onSubmit"
    :submit-label="text('submit_action')"
  />
</template>
