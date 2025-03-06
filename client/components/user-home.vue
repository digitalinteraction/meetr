<script lang="ts" setup>
import { apiClient, ApiEvent } from "../api.js";
import ApiContent from "../components/api-content.vue";
import SvgIcon from "../components/svg-icon.vue";
import { fetchAuth, useAuth, useI18n } from "../lib.js";
import PersonRow from "./person-row.vue";

const text = useI18n();

const auth = useAuth();

function eventRoute(event: ApiEvent) {
  return {
    name: "event",
    params: { event_slug: event.slug },
  };
}

async function onLogout() {
  await apiClient.logout();
  fetchAuth();
}
</script>

<template>
  <stack-layout space="s2" v-if="auth.profile">
    <section class="flow">
      <!-- <h2>{{ text("home.profile_heading") }}</h2> -->
      <PersonRow
        :title="auth.profile.user.name"
        :subtitle="auth.profile.user.role"
        :avatar="auth.profile.user.avatar_url"
      />

      <p>{{ auth.profile?.user.bio }}</p>
    </section>

    <section class="flow">
      <ApiContent slug="about" />
    </section>

    <section class="flow">
      <h2>{{ text("home.events_heading") }}</h2>
      <ul>
        <li v-for="event in auth.profile?.events">
          <RouterLink :to="eventRoute(event)">
            <icon-layout>
              {{ event.name }}
              <SvgIcon name="right" />
            </icon-layout>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section>
      <stack-layout space="s-2">
        <h2>{{ text("home.actions_heading") }}</h2>
        <cluster-layout>
          <button @click="onLogout">{{ text("home.logout_action") }}</button>
        </cluster-layout>
      </stack-layout>
    </section>
  </stack-layout>
</template>
