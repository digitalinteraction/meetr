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
  <footer>
    <cluster-layout space="s-1" align="center" justify="center">
      <span>
        Made by <a href="https://openlab.ncl.ac.uk">Open Lab</a> for
      </span>
      <a href="https://northfutures.org">
        <picture>
          <source
            media="(prefers-color-scheme: dark)"
            srcset="/nf-logo-light.png"
          />
          <img height="24" src="/nf-logo-dark.png" />
        </picture>
      </a>
    </cluster-layout>
  </footer>
</template>
