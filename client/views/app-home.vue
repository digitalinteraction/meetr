<script lang="ts" setup>
import ApiContent from "../components/api-content.vue";
import MainLayout from "../components/main-layout.vue";
import { useI18n, locale } from "../lib.js";

const text = useI18n();

function test() {
  locale.value = "dev";
}
</script>

<template>
  <MainLayout>
    <stack-layout>
      <cluster-layout justify="space-between" align="center">
        <h1 @click="test">{{ text("home.title") }}</h1>
      </cluster-layout>

      <div class="flow">
        <p>This is the home page</p>

        <ApiContent slug="about" />
      </div>
    </stack-layout>
  </MainLayout>
</template>
