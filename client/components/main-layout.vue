<script lang="ts" setup>
import { useAuth } from "../lib.ts";

defineProps<{ size?: string }>();

const auth = useAuth();

const homeRoute = { name: "home" };
</script>

<template>
  <header>
    <cluster-layout justify="space-between" align="center">
      <RouterLink :to="homeRoute" class="mainBrand">Meetr</RouterLink>

      <template v-if="$slots.title">
        <span>
          /
          <slot name="title"></slot>
        </span>
      </template>

      <nav>
        <cluster-layout>
          <RouterLink :to="homeRoute" v-if="auth.profile">
            My profile
          </RouterLink>
        </cluster-layout>
      </nav>
    </cluster-layout>
  </header>
  <main>
    <center-layout :max="size ?? 'var(--measure)'">
      <slot></slot>
    </center-layout>
  </main>
  <footer>Made by <a href="https://openlab.ncl.ac.uk">Open Lab</a></footer>
</template>
