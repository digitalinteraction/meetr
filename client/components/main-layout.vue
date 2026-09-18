<script lang="ts" setup>
import { useAuth } from "../lib.ts";
import AppFooter from "./app-footer.vue";
import Navbar from "./navbar.vue";

defineProps<{ size?: string }>();

const auth = useAuth();

const homeRoute = { name: "home" };
</script>

<template>
  <Navbar :home="homeRoute">
    <template v-if="$slots.title">
      <span>
        /
        <slot name="title"></slot>
      </span>
    </template>
  </Navbar>
  <main>
    <center-layout :max="size ?? 'var(--measure)'">
      <slot></slot>
    </center-layout>
  </main>
  <AppFooter />
</template>
