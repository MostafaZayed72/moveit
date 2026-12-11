<template>
  <div class="relative py-24 px-6 overflow-hidden">
    <!-- Background Image -->
    <div class="absolute inset-0">
      <img src="/images/maastricht-fleet-hero.jpg" class="w-full h-full object-cover object-[center_42%]" alt="MoveIt Maastricht fleet by the Maas bridge" />
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/50 to-slate-950/35"></div>
    </div>

    <div class="container mx-auto max-w-5xl relative z-10">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
        <div v-for="stat in stats" :key="stat.label" data-aos="zoom-in">
          <div class="text-4xl md:text-6xl font-black text-white mb-3 drop-shadow-lg">
            <StatCounter :value="stat.value" :suffix="stat.suffix" :decimals="stat.decimals || 0" />
          </div>
          <div class="text-sm font-bold uppercase tracking-widest text-red-500 drop-shadow-md">{{ stat.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const stats = [
  { value: 1000, suffix: '+', label: 'Moves Completed' },
  { value: 14, suffix: '+', label: 'Cities Covered' },
  { value: 4.9, suffix: '/5', label: 'Average Rating', decimals: 1 },
  { value: 102, suffix: '+', label: '5-Star Reviews' },
]
</script>
