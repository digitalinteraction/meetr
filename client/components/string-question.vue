<script lang="ts" setup>
import type { ApiStringQuestion } from "../api.ts";

// defineEmits<{
//   (e: '')
// }>()

defineProps<{ question: ApiStringQuestion }>();
</script>

<template>
  <label :for="question.id" class="field">
    <span class="field-label">{{ question.label }}</span>

    <span class="field-hint" v-if="question.hint">{{ question.hint }}</span>

    <input type="text" :name="question.id" :id="question.id" />
  </label>
</template>
