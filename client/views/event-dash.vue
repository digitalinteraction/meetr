<script lang="ts" setup>
import QrCode from "qrcodejs";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { apiClient, ApiError, type ApiDashInfo } from "../api.ts";
import AppFooter from "../components/app-footer.vue";
import LeaderboardRow from "../components/leaderboard-row.vue";
import NetworkVis from "../components/network-vis.vue";
import {
  getOrInsert,
  parseHashParams,
  useAuth,
  useI18n,
  usePeriodic,
} from "../lib.ts";
import { eventRoute } from "../router.ts";

const props = defineProps<{ event_slug: string }>();

const text = useI18n("event_dash");
const auth = useAuth();

const route = useRoute();
const router = useRouter();

const error = ref<string>();
const token = computed(() => parseHashParams(route)?.get("token") ?? undefined);

const dash = ref<ApiDashInfo>();

async function fetchData() {
  if (!token.value) return;

  const result = await apiClient.dashboard(props.event_slug, token.value);
  error.value = undefined;

  if (result instanceof ApiError) {
    error.value = result.code;
    console.error("Something went wrong");
    return;
  }
  dash.value = result;
}

onMounted(async () => {
  await fetchData();
});

usePeriodic(10_000, async () => {
  await fetchData();
});

const homeRoute = { name: "home" };

const eventQr = computed(() => {
  if (!dash.value) return;

  const route = router.resolve(eventRoute(dash.value.event.slug));

  const fullUrl = new URL(route.href, location.origin);

  return QrCode.render(
    "svg-uri",
    QrCode.generate(fullUrl.toString(), { quiet: 0 }),
  );
});

//
// Uncomment for counter animation …
//

// const counter = useCounter(
//   //
//   new Date("2026-04-15 09:00:00"),
//   new Date("2026-04-15 15:00:00"),
//   60_000 * 1,
// );

// const filteredConnections = computed(() => {
//   return (dash.value?.connections ?? []).filter(
//     (r) => new Date(r.created) < counter.value,
//   );
// });

const filteredConnections = computed(() => dash.value?.connections ?? []);

const leaderboard = computed(() => {
  if (!dash.value) return undefined;

  const connections = new Map<number, Set<number>>();
  for (const record of filteredConnections.value) {
    getOrInsert(connections, record.user_id, new Set()).add(record.target_id);
    getOrInsert(connections, record.target_id, new Set()).add(record.user_id);
  }

  return dash.value.attendees
    .map((attendee) => ({
      name: attendee.name,
      avatar_url: attendee.avatar_url,
      connections: connections.get(attendee.user_id)?.size ?? 0,
    }))
    .filter((l) => l.connections > 0)
    .sort((a, b) => {
      const diff = b.connections - a.connections;
      return diff == 0 ? b.name.localeCompare(a.name) : diff;
    })
    .slice(0, 10);
});
</script>

<template>
  <cover-layout class="eventDash" centered="main" noPad>
    <header class="navbar">
      <cluster-layout align="center" justify="space-between">
        <RouterLink :to="homeRoute" class="mainBrand">Meetr</RouterLink>
        <span v-if="dash">{{ dash.event.name }}</span>
      </cluster-layout>
      <span></span>
    </header>

    <main v-if="!token" class="eventDash-message">
      <h1>{{ text("not_authorized") }}</h1>
    </main>
    <main v-else-if="error" class="eventDash-message">
      <h1>{{ text("error") }}: {{ error }}</h1>
    </main>
    <main v-else-if="!dash" class="eventDash-message">
      <h1>{{ text("loading") }}</h1>
    </main>

    <main v-else>
      <sidebar-layout side="right" sideWidth="25ch">
        <div class="eventDash-network">
          <NetworkVis
            :attendees="dash.attendees"
            :connections="filteredConnections"
            @click="fetchData"
          />
          <p style="text-align: center">{{ counter }}</p>
        </div>

        <div class="eventDash-sidebar">
          <div class="flow">
            <h2>{{ text("leaderboard_heading") }}</h2>
            <stack-layout space="s0">
              <LeaderboardRow
                v-for="leader in leaderboard"
                :name="leader.name"
                :avatar="leader.avatar_url!"
                :count="leader.connections"
              />
            </stack-layout>
          </div>

          <frame-layout ratio="1:1" v-if="eventQr" class="eventDash-qr">
            <img :src="eventQr" />
          </frame-layout>
        </div>
      </sidebar-layout>
    </main>

    <AppFooter />
  </cover-layout>
</template>

<style>
.eventDash h1 {
  text-align: center;
}
.eventDash main {
  padding-block: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
}
.eventDash main sidebar-layout {
  flex: 1;
}
.eventDash pre {
  max-height: 50vh;
}
.eventDash .appFooter {
  padding-block-start: 0;
}

.eventDash-message {
  /* display: flex;
  flex-direction: column;
  justify-content: center; */
}
.eventDash-message > * + * {
  margin-block-start: var(--flow, 1em);
}

/* .eventDash-dash {
  display: flex;
  flex-wrap: wrap;
  height: 100%;
  overflow-x: auto;
} */

.eventDash-network {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.eventDash-sidebar {
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  position: relative;
}

.eventDash-qr {
  position: sticky;
  bottom: 0;
  background-color: white;
}
</style>
