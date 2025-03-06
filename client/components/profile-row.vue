<script lang="ts" setup>
import { RouteLocationRaw } from "vue-router";
import { ApiEvent, ApiEventAttendee } from "../api.ts";
import PersonRow from "./person-row.vue";
import SimpleIcon from "./simple-icon.vue";

defineProps<{
  profile: ApiEventAttendee;
  event: ApiEvent;
  to: RouteLocationRaw;
}>();
</script>

<template>
  <RouterLink class="profileRow" :to="to">
    <PersonRow
      :title="profile.name"
      :subtitle="profile.role"
      :avatar="profile.avatar_url"
    >
      <template #after>
        <SimpleIcon name="right" label="" />
      </template>
    </PersonRow>
  </RouterLink>
</template>

<style>
.profileRow {
  text-decoration: none;
}
</style>
