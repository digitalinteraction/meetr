<script lang="ts" setup>
import { useI18n } from "../lib.ts";
import AppFooter from "./app-footer.vue";

const text = useI18n();
</script>

<template>
  <div class="slimLayout">
    <header>
      <center-layout>
        <div>
          <h1>{{ text("general.app_title") }}</h1>
          <p>{{ text("general.app_strapline") }}</p>
        </div>
      </center-layout>
    </header>

    <main>
      <center-layout>
        <slot></slot>
      </center-layout>
    </main>
    <AppFooter />
  </div>
</template>

<style>
.slimLayout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: var(--s1);

  --gutters: var(--s0);

  > * {
    padding-inline: var(--gutters);
  }

  & > header {
    margin-block-start: var(--s2);
    margin-block-end: var(--s0);
    text-align: center;

    & h1 {
      color: var(--meetr-navy);
    }
    & p {
      color: var(--meetr-orange);
      font-weight: bold;
    }
  }

  & > main {
    flex: 1;
  }

  & > footer {
    margin-block-start: var(--s4);
  }
}
</style>
