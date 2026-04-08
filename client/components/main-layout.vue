<script lang="ts" setup>
import { useAuth } from "../lib.ts";
import AppFooter from "./app-footer.vue";

defineProps<{ size?: string }>();

const auth = useAuth();

const homeRoute = { name: "home" };
</script>

<template>
  <header class="navbar">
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
        </cluster-layout>
      </nav>
    </cluster-layout>
  </header>
  <main>
    <center-layout :max="size ?? 'var(--measure)'">
      <slot></slot>
    </center-layout>
  </main>
  <AppFooter />
</template>
