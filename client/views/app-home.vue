<script lang="ts" setup>
import { useAuth } from "../lib.js";

import MainLayout from "../components/main-layout.vue";
import PublicHome from "../components/public-home.vue";
import UserHome from "../components/user-home.vue";

const auth = useAuth();
</script>

<template>
  <MainLayout>
    <UserHome v-if="auth.profile" />
    <PublicHome v-else />
  </MainLayout>
</template>
