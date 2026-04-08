<script lang="ts" setup>
import * as d3 from "d3";
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import type { ApiDashInfo } from "../api.ts";
import { getOrInsert } from "../lib.ts";

const props = defineProps<{ dash: ApiDashInfo }>();

interface NetworkNode {
  index?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;

  id: number;
  name: string;
  avatar?: string;
  group?: string;
  count: number;
}

interface NetworkConnection {
  source: NetworkNode;
  target: NetworkNode;
}

const cell = 30;
const width = 928;
const height = 742;
const strength = -400;
const viewbox = `${-width / 2} ${-height / 2} ${width} ${height}`;

const simulation = shallowRef<d3.Simulation<NetworkNode, NetworkConnection>>();

const nodes = ref<NetworkNode[]>([]);
const lines = ref<NetworkConnection[]>([]);

const color = d3.scaleOrdinal(d3.schemeCategory10);

function setup() {
  simulation.value?.stop();

  console.log("redraw");

  const connections = new Map<number, Set<number>>();
  for (const record of props.dash.connections) {
    getOrInsert(connections, record.user_id, new Set()).add(record.target_id);
    getOrInsert(connections, record.target_id, new Set()).add(record.user_id);
  }

  // diff the atendees and rendered nodes so they merge together rather than reset
  for (const attendee of props.dash.attendees) {
    const found = nodes.value.find((n) => n.id == attendee.user_id);
    const count = connections.get(attendee.user_id)?.size ?? 0;
    if (found) {
      found.name = attendee.name;
      found.avatar = attendee.avatar_url!;
      found.count = count;
    } else {
      nodes.value.push({
        id: attendee.user_id,
        name: attendee.name,
        avatar: attendee.avatar_url!,
        count,
      });
    }
  }

  const rawLines: NetworkConnection[] = [];
  const added = new Set<`${number}-${number}`>();

  for (const record of props.dash.connections) {
    if (added.has(`${record.user_id}-${record.target_id}`)) continue;
    if (added.has(`${record.target_id}-${record.user_id}`)) continue;
    rawLines.push({
      source: record.user_id as any,
      target: record.target_id as any,
    });
    added.add(`${record.user_id}-${record.target_id}`);
    added.add(`${record.target_id}-${record.user_id}`);
  }

  lines.value = rawLines;

  simulation.value = d3
    .forceSimulation(nodes.value)
    .force(
      "link",
      d3.forceLink<NetworkNode, NetworkConnection>(lines.value).id((l) => l.id),
    )
    .force("charge", d3.forceManyBody().strength(strength))
    .force("x", d3.forceX(width / 2))
    .force("y", d3.forceY(height / 2));

  // simulation.value.on("tick", () => {
  //   // triggerRef(nodes);
  //   nodes.value = [...nodes.value];
  //   lines.value = [...lines.value];
  //   // triggerRef(lines);
  // });

  // The simulation updates the nodes/lines and trigger re-rendering
}

onMounted(() => setup());

watch(props, () => setup());

onUnmounted(() => {
  simulation.value?.stop();
});

const activeNodes = computed(() => {
  return nodes.value.filter((n) => n.count > 0);
});
</script>

<template>
  <svg :width="width" :height="height" :view-box="viewbox" class="networkVis">
    <g stroke="#999" stroke-opacity="0.6">
      <line
        v-for="line in lines"
        :key="`${line.source.id}-${line.target.id}`"
        stroke-width="1"
        :x1="line.source.x"
        :y1="line.source.y"
        :x2="line.target.x"
        :y2="line.target.y"
      />
    </g>
    <g stroke="#fff" stroke-width="1.5">
      <image
        v-for="node in activeNodes"
        :key="node.id"
        :width="cell"
        :height="cell"
        :href="node.avatar"
        :fill="color(node.group ?? '?')"
        :x="node.x"
        :y="node.y"
        clip-path="inset(0% round 50%)"
        :transform="`translate(${-cell / 2}, ${-cell / 2})`"
      />
      <!-- scale(${Math.sqrt(node.count)})  -->
    </g>
  </svg>
</template>

<style>
.networkVis {
  max-width: 100%;
  height: auto;

  background-color: #fafafa;
}
.networkVis * {
  transform-box: fill-box;
}
</style>
