<script lang="ts" setup>
import { useAuth } from "../lib.ts";
import AppFooter from "./app-footer.vue";
import Navbar from "./navbar.vue";

defineProps<{ size?: string }>();

const auth = useAuth();

const homeRoute = { name: "home" };
</script>

<template>
  <div class="mainLayout">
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
  </div>
</template>

<style>
.mainLayout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: var(--s1);

  & > main {
    flex: 1;
    padding-inline: var(--s-1);
  }
}
</style>
