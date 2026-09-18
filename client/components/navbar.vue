<template>
  <header class="navbar">
    <cluster-layout align="center" justify="space-between">
      <RouterLink :to="home" class="mainBrand">Meetr</RouterLink>

      <span v-if="$slots.title">
        /
        <slot name="title"></slot>
      </span>

      <nav>
        <ul>
          <li>...</li>
        </ul>

        <!-- <cluster-layout>
          <RouterLink :to="homeRoute" v-if="auth.profile">
            <cluster-layout space="s-3" align="center">
              <img
                v-if="auth.profile.user.avatar_url"
                :src="auth.profile.user.avatar_url"
                width="24"
                height="24"
                class="rounded"
              />
              <span>My profile</span>
            </cluster-layout>
          </RouterLink>
        </cluster-layout> -->
      </nav>
    </cluster-layout>
    <span></span>
  </header>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";

defineProps<{ home: RouteLocationRaw }>();
</script>

<style>
.navbar {
  padding: var(--s-1);
  line-height: 1;
  border-bottom: var(--border-thin) solid var(--color-border);
  background-color: var(--meetr-white);

  & nav ul {
    display: flex;
    gap: var(--s0);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  & .mainBrand {
    color: var(--meetr-navy);
    font-weight: 600;
    text-decoration: none;
    font-size: var(--size-l);
  }
}
</style>
