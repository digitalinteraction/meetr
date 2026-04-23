<script lang="ts" setup>
import * as d3 from "d3";
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import type { ApiConnection, ApiDashInfo, ApiEventAttendee } from "../api.ts";
import { getOrInsert } from "../lib.ts";

const props = defineProps<{
  connections: ApiConnection[];
  attendees: ApiEventAttendee[];
}>();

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

const cell = 40;
const width = 1000;
const height = 800;
const strength = -400;
const viewbox = `${-width / 2} ${-height / 2} ${width} ${height}`;

const simulation = shallowRef<d3.Simulation<NetworkNode, NetworkConnection>>();

const nodes = ref<NetworkNode[]>([]);
const lines = ref<NetworkConnection[]>([]);

function setup() {
  simulation.value?.stop();

  const connections = new Map<number, Set<number>>();
  for (const record of props.connections) {
    getOrInsert(connections, record.user_id, new Set()).add(record.target_id);
    getOrInsert(connections, record.target_id, new Set()).add(record.user_id);
  }

  // diff the atendees and rendered nodes so they merge together rather than reset
  for (const attendee of props.attendees) {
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

  lines.value = props.connections.map((record) => ({
    source: record.user_id as any,
    target: record.target_id as any,
  }));

  if (!simulation.value) {
    // …
    // Create the simulation if not already created
    simulation.value = d3
      .forceSimulation(nodes.value)
      .force(
        "link",
        d3
          .forceLink<NetworkNode, NetworkConnection>(lines.value)
          .id((l) => l.id),
      )
      .force("charge", d3.forceManyBody().strength(strength))
      .force("x", d3.forceX())
      .force("y", d3.forceY());
  } else {
    // …

    // Update nodes
    simulation.value.nodes(nodes.value);

    // Update links
    simulation.value
      .force<d3.ForceLink<NetworkNode, NetworkConnection>>("link")
      ?.links(lines.value);

    // Restart but not to aggressively
    simulation.value.alpha(0.1).restart();
  }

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
  <svg :width="width" :height="height" :viewBox="viewbox" class="networkVis">
    <g stroke="#999" stroke-opacity="0.6">
      <line
        v-for="line in lines"
        :key="`${line.source.id}-${line.target.id}`"
        stroke-width="2"
        :x1="line.source.x"
        :y1="line.source.y"
        :x2="line.target.x"
        :y2="line.target.y"
      />
    </g>
    <g stroke="#fff" stroke-width="0">
      <g
        v-for="node in activeNodes"
        :key="node.id"
        :transform="`translate(${node.x}, ${node.y})`"
      >
        <circle :r="cell / 2 + 1" fill="#00000000" />
        <image
          :width="cell"
          :height="cell"
          :href="node.avatar"
          preserveAspectRatio="xMidYMid slice"
          clip-path="circle()"
          :x="-cell / 2"
          :y="-cell / 2"
        />
      </g>
    </g>
  </svg>
</template>

<style>
.networkVis {
  width: 100%;
  max-width: min(100%, 1100px);
  height: auto;

  background-color: #fafafa;
}
.networkVis * {
  transform-box: fill-box;
}
</style>
