<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

defineProps<{ to: RouteLocationRaw }>();

const text = useI18n();
</script>

<template>
  <p class="backButton">
    <RouterLink :to="to">
      <icon-layout space="s-3">
        <SvgIcon name="left" />
        <span>{{ text("event_profile.back") }}</span>
      </icon-layout>
    </RouterLink>
  </p>
</template>
