<script lang="ts" setup>
import { computed } from "vue";
import type { ApiLabel, ApiLabelQuestion, ApiTaxonomy } from "../api.ts";
import { useI18n } from "../lib.ts";

const text = useI18n();

const props = defineProps<{
  question: ApiLabelQuestion;
  taxonomies: ApiTaxonomy[];
}>();

const taxonomy = computed(() => {
  return props.taxonomies.find((t) => t.id === props.question.taxonomy_id);
});

function namify(label: ApiLabel) {
  return `label_${props.question.id}_${label.id}`;
}
</script>

<template>
  <!-- Multiple choice -->
  <template v-if="true || question.multiple">
    <div class="field">
      <p class="field-label">{{ question.label }}</p>

      <p class="field-hint" v-if="question.hint">{{ question.hint }}</p>

      <label v-for="label in taxonomy?.labels" class="checkbox">
        <input
          :type="question.multiple ? 'checkbox' : 'radio'"
          :name="question.id"
          :id="namify(label)"
          :value="label.id"
        />
        <span>
          {{ label.name }}
        </span>
      </label>
    </div>
  </template>

  <!-- Pick one -->
  <template v-else>
    <label :for="question.id" class="field">
      <span class="field-label"> {{ question.label }} </span>

      <span class="field-hint" v-if="question.hint">{{ question.hint }}</span>

      <select :name="question.id" :id="question.id">
        <option selected disabled>{{ text("general.not_selected") }}</option>
        <option v-for="label in taxonomy?.labels" :value="label.id">
          {{ label.name }}
        </option>
      </select>
    </label>
  </template>
</template>
