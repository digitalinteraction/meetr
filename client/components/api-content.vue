<script lang="ts" setup>
import { ref, watchEffect } from "vue";
import { apiClient } from "../api.ts";

const props = defineProps<{ slug: string }>();

const content = ref<string | null>(null);

watchEffect(async () => {
  content.value = await apiClient.getContent(props.slug);
});
</script>

<template>
  <!-- TODO: I'd like this to not have a root-level div -->
  <div v-if="content" v-html="content" class="flow"></div>
  <slot v-else></slot>
</template>
