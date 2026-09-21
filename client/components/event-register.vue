<script lang="ts" setup>
import type { ApiEventDetails } from "../api.ts";
import AttendEvent from "./attend-event.vue";
import SlimLayout from "./slim-layout.vue";

const props = defineProps<{ slug: string; details: ApiEventDetails }>();

const emit = defineEmits<{ (event: "attend"): void }>();

function onAttend() {
  emit("attend");
}
</script>

<template>
  <SlimLayout v-if="details">
    <stack-layout space="s3">
      <!-- Back button ? -->

      <AttendEvent v-if="details" :event="details.event" @submit="onAttend" />
    </stack-layout>
  </SlimLayout>
</template>
