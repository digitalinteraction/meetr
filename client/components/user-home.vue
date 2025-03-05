<script lang="ts" setup>
import { apiClient, ApiEvent } from "../api.js";
import ApiContent from "../components/api-content.vue";
import SvgIcon from "../components/svg-icon.vue";
import {
  useI18n,
  locale,
  useAuth,
  FALLBACK_AVATAR,
  fetchAuth,
} from "../lib.js";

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
  <stack-layout space="s2">
    <section class="flow">
      <!-- <h2>{{ text("home.profile_heading") }}</h2> -->
      <cluster-layout align="center" space="s-1">
        <img
          :src="auth.profile?.user.avatar_url ?? FALLBACK_AVATAR"
          alt=""
          class="userAvatar"
          width="48"
          height="48"
        />
        <stack-layout space="0">
          <span class="profileRow-name">{{ auth.profile?.user.name }}</span>
          <span class="profileRow-role">{{ auth.profile?.user.role }}</span>
        </stack-layout>
      </cluster-layout>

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
