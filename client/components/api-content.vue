<script lang="ts" setup>
import { ref, watchEffect } from "vue";
import { apiClient } from "../api";

const props = defineProps<{ slug: string }>();

const content = ref<string | null>(null);

watchEffect(async () => {
  content.value = await apiClient.getContent(props.slug);
});
</script>

<template>
  <div v-if="content" v-html="content"></div>
</template>
