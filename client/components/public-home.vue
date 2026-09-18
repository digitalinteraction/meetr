<script lang="ts" setup>
import ApiContent from "../components/api-content.vue";

const loginRoute = {
  name: "login",
};
</script>

<template>
  <div class="publicHome">
    <stack-layout>
      <section class="flow">
        <ApiContent slug="about" />
      </section>

      <section class="flow">
        <p>You are not logged in</p>
        <p>
          <RouterLink :to="loginRoute">Log in</RouterLink>
        </p>
      </section>
    </stack-layout>
  </div>
</template>

<style>
.publicHome {
  margin-block: var(--s2);
}
</style>
