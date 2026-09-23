<script lang="ts" setup>
import { computed } from "vue";
import { FALLBACK_AVATAR } from "../lib.ts";

const props = defineProps<{
  avatar?: string | null;
  title: string;
  subtitle: string | string[];
}>();

const altText = computed(() => `Headshot of ${props.title}`);
</script>

<template>
  <div class="personRow">
    <slot name="before"></slot>
    <img
      class="personRow-avatar"
      :src="avatar ?? FALLBACK_AVATAR"
      width="48"
      height="48"
      :alt="altText"
    />
    <stack-layout space="s-3">
      <span class="personRow-title">{{ title }}</span>
      <span class="personRow-subtitle">
        <template v-if="Array.isArray(subtitle)">
          <cluster-layout space="s-1">
            <span class="inlineLabel" v-for="value in subtitle">{{
              value
            }}</span>
          </cluster-layout>
        </template>
        <template v-else>
          {{ subtitle }}
        </template>
      </span>
    </stack-layout>
    <slot name="after"></slot>
  </div>
</template>

<style>
.personRow {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  color: var(--meetr-black);
}
.personRow .icon {
  flex-shrink: 0;
}
a:has(.personRow) {
  text-decoration: none;
}
.personRow-avatar {
  border-radius: 50%;
  aspect-ratio: 1/1;
  object-fit: cover;
}
.personRow-title {
  font-size: 1.4em;
  font-weight: bold;
  color: var(--color);
  line-height: 1.2;
}
.personRow > stack-layout {
  align-items: flex-start;
  flex: 1;
}
a:hover .personRow-title {
  text-decoration: underline;
}
a:hover .personRow-avatar {
  outline: var(--border-thin) solid var(--color);
  outline-offset: calc(var(--border-thin) * -1);
}
.personRow-subtitle {
  color: var(--color);
  line-height: 1;
}
</style>
