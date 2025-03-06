<script lang="ts" setup>
import { computed } from "vue";
import { ApiEvent, ApiEventAttendee } from "../api.ts";
import { FALLBACK_AVATAR } from "../lib.ts";
import SimpleIcon from "./simple-icon.vue";
import { RouteLocationRaw } from "vue-router";

const props = defineProps<{
  profile: ApiEventAttendee;
  event: ApiEvent;
  to: RouteLocationRaw;
}>();

const altText = computed(() => `Headshot of ${props.profile.name}`);
</script>

<template>
  <RouterLink class="profileRow" :to="to">
    <cluster-layout align="center" space="s-1">
      <img
        class="profileRow-avatar"
        :src="profile.avatar_url ?? FALLBACK_AVATAR"
        width="48"
        height="48"
        :alt="altText"
      />
      <stack-layout space="0">
        <span class="profileRow-name">{{ profile.name }}</span>
        <span class="profileRow-role">{{ profile.role }}</span>
      </stack-layout>
      <SimpleIcon name="right" label="" />
    </cluster-layout>
  </RouterLink>
</template>

<style>
.profileRow {
  text-decoration: none;
}
.profileRow-avatar {
  border-radius: 50%;
  aspect-ratio: 1/1;
  object-fit: cover;
}
.profileRow-name {
  font-size: 1.4em;
  font-weight: bold;
  color: var(--color);
  line-height: 1;
}
.profileRow stack-layout {
  align-items: flex-start;
}
.profileRow:hover .profileRow-name {
  text-decoration: underline;
}
.profileRow:hover .profileRow-avatar {
  outline: var(--border-thin) solid var(--color);
  outline-offset: calc(var(--border-thin) * -1);
}
.profileRow-role {
  color: var(--color);
  line-height: 1;
  text-decoration: none;
}
</style>
