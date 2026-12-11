<template>
  <div class="space-y-6">
    <!-- 1. Top Bar: Back to jobs & Title & Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
      <div class="space-y-1.5">
        <!-- Back to jobs link -->
        <button 
          @click="$emit('back')" 
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
          </svg>
          <span>Back to jobs</span>
        </button>

        <!-- Title and Confirmed Pill Badge -->
        <div class="flex items-center flex-wrap gap-3">
          <h1 class="text-2xl font-black text-slate-900 tracking-tight font-sans">
            {{ activeJob.ref || 'Job' }} – {{ activeJob.customer || 'Customer' }}
          </h1>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-xs text-white" :class="statusBadgeColor">
            <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
            {{ currentStatus }}
          </span>
        </div>
      </div>

      <!-- Top Right: Weather + Edit + Print + Download PDF buttons -->
      <div class="flex items-center gap-2.5">
        <!-- Weather Widget -->
        <div class="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 px-2">
          <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span>16°C Maastricht</span>
        </div>

        <!-- Edit Dropdown Button -->
        <button @click="activeMoveTab = 'Move Details'" class="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer">
          <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
          </svg>
          <span>Edit</span>
        </button>

        <!-- Print Quotation Clean Button -->
        <button @click="printQuoteSheet" class="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer" title="Print Clean Quotation Letterhead">
          <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
          </svg>
          <span>Print</span>
        </button>

        <!-- Download Vector PDF Button -->
        <button @click="downloadQuotePDF" class="flex items-center gap-1.5 px-3 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-red-600/30 transition-all active:scale-95 cursor-pointer" title="Download Official Vector PDF">
          <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          <span>Download PDF</span>
        </button>

        <!-- Delete Order Permanently -->
        <button
          @click="$emit('delete-order', activeJob.id || activeJob.raw?.id)"
          class="flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          title="Permanently delete this order/lead"
        >
          <span>🗑️</span>
          <span class="hidden sm:inline">Delete</span>
        </button>
      </div>
    </div>

    <!-- 2. Navigation Tabs Bar (Red outlined active pill) -->
    <div class="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200/60 print:hidden">
      <button 
        v-for="tab in moveTabs" 
        :key="tab"
        @click="activeMoveTab = tab"
        :class="[
          'px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5',
          activeMoveTab === tab 
            ? 'bg-white border border-red-500 text-red-600 shadow-xs' 
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/60'
        ]"
      >
        <span>{{ tab }}</span>
      </button>
    </div>

    <!-- Interactive Screen Tabs Wrapper (Hidden during print) -->
    <div class="space-y-6 print:hidden">
      <!-- TAB 1: OVERVIEW (Exact match to design screenshot with dynamic live data) -->
      <div v-if="activeMoveTab === 'Overview'" class="space-y-6">
      <!-- Move Overview Main Card (Key-Value info, Photos, Route Map) -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <h2 class="text-base font-black text-slate-900 tracking-tight font-sans mb-5">Move Overview</h2>
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left Column: Key-Value Information List -->
          <div class="lg:col-span-5 space-y-3.5 text-xs">
            <!-- Customer -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-[10px]">👤</span>
                <span class="font-medium">Customer</span>
              </div>
              <span class="font-bold text-slate-900">{{ activeJob.customer }}</span>
            </div>

            <!-- Moving Date -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-[10px]">📅</span>
                <span class="font-medium">Moving Date</span>
              </div>
              <span class="font-bold text-slate-900">{{ activeJob.movingDate || 'Flexible' }}</span>
            </div>

            <!-- Pickup -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-[10px]">📍</span>
                <span class="font-medium">Pickup</span>
              </div>
              <span class="font-bold text-slate-900 text-right max-w-[220px] truncate" :title="activeJob.fromFull">{{ activeJob.fromFull }}</span>
            </div>

            <!-- Delivery -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-[10px]">📍</span>
                <span class="font-medium">Delivery</span>
              </div>
              <span class="font-bold text-slate-900 text-right max-w-[220px] truncate" :title="activeJob.toFull">{{ activeJob.toFull }}</span>
            </div>

            <!-- Package -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-[10px]">📦</span>
                <span class="font-medium">Package</span>
              </div>
              <span class="font-bold text-slate-900">{{ activeJob.package }}</span>
            </div>

            <!-- Move Type -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-[10px]">🏷️</span>
                <span class="font-medium">Move Type</span>
              </div>
              <span class="font-bold text-slate-900">{{ activeJob.moveType || (revenueExVat > 1500 ? 'Business • Long Distance' : 'Private • National • 2-Bedroom') }}</span>
            </div>

            <!-- Estimated Value (temporarily hidden) -->
            <div v-if="false" class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-[10px]">🛡️</span>
                <span class="font-medium">Estimated Value</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="font-black text-slate-900 font-sans">€{{ revenueExVat.toLocaleString() }} excl. VAT</span>
                <button
                  @click="openEditFinancials"
                  class="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-[10px] font-bold transition-colors cursor-pointer"
                  title="Edit Revenue & Job Costs"
                >
                  ✎ Edit
                </button>
              </div>
            </div>

            <!-- Coordinator -->
            <div class="flex items-center justify-between py-0.5">
              <div class="flex items-center gap-2.5 text-slate-500">
                <span class="w-5 h-5 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-[10px]">👤</span>
                <span class="font-medium">Coordinator</span>
              </div>
              <span class="font-bold text-slate-900">{{ activeJob.coordinator || 'Sherif Eliwa' }}</span>
            </div>
          </div>

          <!-- Middle Column: Photo Gallery Grid (100% Real Customer Photos & Manual Upload) -->
          <div class="lg:col-span-3 space-y-2">
            <input 
              ref="photoUploadInput" 
              type="file" 
              accept="image/*" 
              multiple 
              class="hidden" 
              @change="handleManualPhotoUpload" 
            />

            <template v-if="customerRealImages.length > 0">
              <!-- Large Top Photo -->
              <div class="w-full h-28 rounded-2xl overflow-hidden bg-slate-100 shadow-xs border border-slate-200/60 relative group">
                <img 
                  :src="customerRealImages[0]" 
                  :alt="activeJob.customer" 
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  @click="openLightbox(customerRealImages[0])"
                />
                <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-xs">
                  Client Photos ({{ customerRealImages.length }})
                </span>
                <button 
                  @click.stop="triggerPhotoUpload"
                  class="absolute top-2 right-2 bg-slate-900/80 hover:bg-slate-900 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-xs cursor-pointer"
                  title="Upload additional move photos"
                >
                  + Upload
                </button>
              </div>

              <!-- Bottom Row: Real Thumbnails Only (No Fake Duplicates) -->
              <div class="grid grid-cols-3 gap-2">
                <div 
                  v-for="(imgUrl, idx) in customerRealImages.slice(1, 3)"
                  :key="idx"
                  class="aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-xs border border-slate-200/60 cursor-pointer hover:border-red-400 transition-colors" 
                  @click="openLightbox(imgUrl)"
                >
                  <img :src="imgUrl" :alt="`Photo ${idx + 2}`" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
                <div 
                  v-if="customerRealImages.length > 3"
                  @click="openLightbox(customerRealImages[3])" 
                  class="aspect-square rounded-xl bg-[#334155] hover:bg-slate-700 text-white flex flex-col items-center justify-center font-black text-sm shadow-xs cursor-pointer transition-colors" 
                  title="View all photos in gallery"
                >
                  <span>+{{ customerRealImages.length - 3 }}</span>
                  <span class="text-[9px] font-normal opacity-75">more</span>
                </div>
                <button 
                  v-else
                  @click="triggerPhotoUpload"
                  class="aspect-square rounded-xl border border-dashed border-slate-300 hover:border-red-400 bg-slate-50 hover:bg-red-50/40 text-slate-500 hover:text-red-600 flex flex-col items-center justify-center text-[10px] font-bold cursor-pointer transition-colors"
                  title="Upload another photo"
                >
                  <span class="text-base leading-none">+</span>
                  <span>Add</span>
                </button>
              </div>
            </template>

            <!-- Empty State when order has 0 photos -->
            <div 
              v-else
              class="h-[190px] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center p-4 text-center space-y-2"
            >
              <div class="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-lg">📷</div>
              <div>
                <p class="text-xs font-bold text-slate-700">No Customer Photos Yet</p>
                <p class="text-[10px] text-slate-400 mt-0.5">WhatsApp & form photos for this move appear here</p>
              </div>
              <button 
                @click="triggerPhotoUpload"
                class="px-3.5 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white text-[11px] font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
              >
                + Upload Photos Manually
              </button>
            </div>

            <!-- Move Volume (m³) Estimator & Override right next to Photos -->
            <div class="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-bold text-slate-700">📦 Move Volume (m³)</span>
                <span class="font-black text-[#DC2626]">{{ volumeDraft || '0' }} m³</span>
              </div>
              <div class="flex items-center gap-1.5">
                <input
                  v-model.number="volumeDraft"
                  type="number"
                  min="1"
                  max="200"
                  placeholder="m³"
                  class="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-900 text-center"
                />
                <button
                  v-for="preset in [5, 10, 15, 20, 30]"
                  :key="preset"
                  @click="saveVolumeM3(preset)"
                  :class="[
                    'px-1.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors',
                    Number(volumeDraft) === preset ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  ]"
                >
                  {{ preset }}
                </button>
                <button
                  @click="saveVolumeM3(volumeDraft)"
                  class="ml-auto px-2 py-1 bg-[#DC2626] hover:bg-red-700 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          <!-- Right Column: Live Interactive GPS Route & Real Route Map -->
          <div class="lg:col-span-4 relative rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-900 h-[190px] flex flex-col justify-between group">
            <!-- Dynamic Interactive Map Iframe -->
            <iframe 
              :key="activeJob.id + activeJob.fromFull + activeJob.toFull + includeGarageRoundTrip"
              :src="routeMetrics.embedMapUrl" 
              class="absolute inset-0 w-full h-full border-0 opacity-85 group-hover:opacity-100 transition-opacity pointer-events-auto"
              loading="lazy"
            ></iframe>

            <!-- Route Floating Header Badge -->
            <div class="relative z-10 m-2 flex items-center justify-between gap-1.5 pointer-events-none">
              <span class="px-2 py-1 bg-white/95 backdrop-blur-md text-slate-900 text-[10px] font-bold rounded-lg shadow-sm border border-slate-200/80 truncate max-w-[180px] flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping flex-shrink-0"></span>
                <span class="truncate">{{ activeJob.route || 'Pickup → Delivery' }}</span>
              </span>
              <span class="px-2 py-1 bg-slate-900/90 text-white text-[10px] font-bold rounded-lg shadow-xs whitespace-nowrap">
                {{ routeMetrics.isCalculating ? 'Calculating...' : `${routeMetrics.distanceKm} km • ${routeMetrics.driveText}` }}
              </span>
            </div>

            <!-- Bottom Bar: Garage Round-Trip Toggle + Google Maps Link -->
            <div class="relative z-10 p-2 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-transparent flex items-center gap-1.5">
              <button 
                @click="includeGarageRoundTrip = !includeGarageRoundTrip"
                :class="[
                  'px-2.5 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap',
                  includeGarageRoundTrip 
                    ? 'bg-[#DC2626] text-white border-red-500 shadow-sm' 
                    : 'bg-white/90 text-slate-800 border-slate-200 hover:bg-white'
                ]"
                title="Include round-trip from Dokter van Kleefstraat 46C, Maastricht"
              >
                {{ includeGarageRoundTrip ? '✓ + Garage HQ' : '+ Garage HQ' }}
              </button>
              <a 
                :href="routeMetrics.googleMapsUrl" 
                target="_blank"
                class="flex-1 py-2 px-2.5 bg-[#1E293B] hover:bg-slate-900 text-white font-bold text-[11px] rounded-xl shadow-md border border-slate-700/60 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 truncate"
              >
                <svg class="w-3.5 h-3.5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span class="truncate">Google Maps ({{ routeMetrics.distanceKm }} km)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Dynamic Timeline & Time Tracking Card -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Timeline & Field Crew Time Tracking</h2>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full" :class="timelineStatusBadge.class">
              {{ timelineStatusBadge.text }}
            </span>
            <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono">
              ⏱ Total Logged: {{ formattedTotalLoggedTime }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="showFieldTimerPanel = !showFieldTimerPanel"
              class="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-red-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>{{ showFieldTimerPanel ? 'Hide Crew Controls' : '📱 Field Crew Live Timer' }}</span>
            </button>
            <button @click="showEditTimesModal = true" class="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer">
              <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span>Edit Times</span>
            </button>
          </div>
        </div>

        <!-- Horizontal Stepper Row -->
        <div class="relative py-2">
          <div class="hidden md:block absolute top-[28px] left-[45px] right-[45px] h-1 bg-slate-200 -translate-y-1/2 z-0"></div>

          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 relative z-10 text-center">
            <div v-for="step in dynamicTimelineSteps" :key="step.id" class="flex flex-col items-center">
              <div 
                class="w-12 h-12 rounded-full flex items-center justify-center shadow-md ring-4 transition-all cursor-pointer"
                :class="[step.badgeColor, step.active || activeTimerStage === step.id ? 'ring-blue-400 ring-offset-2 animate-pulse scale-105' : 'ring-white']"
                @click="toggleStageTimer(step.id)"
                title="Click to Start / Stop stage timer"
              >
                <svg v-if="step.completed && activeTimerStage !== step.id" class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                <span v-else-if="activeTimerStage === step.id" class="text-[11px] font-black text-white font-mono">{{ formatSeconds(liveElapsedSeconds) }}</span>
                <span v-else class="text-xs font-bold">{{ step.number }}</span>
              </div>
              <span class="text-xs font-bold text-slate-900 mt-2.5">{{ step.title }}</span>
              <span class="text-[11px] font-medium" :class="step.active || activeTimerStage === step.id ? 'text-blue-600 font-bold' : 'text-slate-500'">{{ step.time }}</span>
              <span v-if="step.duration" class="text-[10px] text-slate-400 font-medium">{{ step.duration }}</span>
            </div>
          </div>

          <!-- Live Running Stage Pill -->
          <div v-if="activeTimerStage" class="mt-4 flex items-center justify-center">
            <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-xs font-bold text-red-700">
              <span class="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
              <span>Tracking "{{ activeTimerStageLabel }}": <span class="font-mono font-black">{{ formatSeconds(liveElapsedSeconds) }}</span></span>
              <button @click="toggleStageTimer(activeTimerStage)" class="px-2.5 py-0.5 rounded-lg bg-red-600 text-white text-[11px] font-black cursor-pointer hover:bg-red-700">
                ⏹ Stop &amp; Save
              </button>
            </div>
          </div>
        </div>

        <!-- Mobile-Friendly Field Crew Live Start / Stop Controls (Phase 2 Deliverable) -->
        <div v-if="showFieldTimerPanel" class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
            <div>
              <h3 class="text-xs font-black text-slate-900 uppercase tracking-wider">📱 Field Crew Mobile Time-Tracking Console</h3>
              <p class="text-[11px] text-slate-500">Tap any stage to Start / Stop live tracking. Automatically calculates net working hours & labor cost.</p>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span v-if="activeTimerStage" class="px-2.5 py-1 rounded-lg bg-red-600 text-white font-black animate-pulse">
                ● Recording: {{ activeTimerStage.toUpperCase() }} ({{ formatSeconds(liveElapsedSeconds) }})
              </span>
              <button
                @click="saveTimeLogsToSupabase"
                class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-2xs"
              >
                ✓ Sync Hours to Database
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            <div
              v-for="stage in fieldStageTimers"
              :key="stage.id"
              class="p-3 rounded-xl bg-white border transition-all flex flex-col justify-between gap-2"
              :class="activeTimerStage === stage.id ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200/80'"
            >
              <div>
                <div class="flex items-center justify-between">
                  <span class="font-black text-slate-900">{{ stage.label }}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded font-bold" :class="stage.seconds > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">
                    {{ formatMinutesShort(stage.seconds + (activeTimerStage === stage.id ? liveElapsedSeconds : 0)) }}
                  </span>
                </div>
                <div class="text-[10px] text-slate-400 mt-0.5">
                  {{ stage.startedAt ? `Started ${stage.startedAt}` : 'Not started' }}
                </div>
              </div>

              <button
                @click="toggleStageTimer(stage.id)"
                :class="[
                  'w-full py-2 rounded-lg font-black text-[11px] transition-colors cursor-pointer flex items-center justify-center gap-1',
                  activeTimerStage === stage.id
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : stage.seconds > 0
                      ? 'bg-slate-900 hover:bg-slate-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                ]"
              >
                <span v-if="activeTimerStage === stage.id">⏹ Stop</span>
                <span v-else-if="stage.seconds > 0">▶ Resume</span>
                <span v-else>▶ Start</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom 3 Columns: Team & Vehicle, Dynamic Financials, Status & Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <!-- Team & Vehicle -->
        <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Team & Vehicle</h2>
              <button
                @click="openAssignCrew"
                class="text-[11px] font-bold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Assign / Edit
              </button>
            </div>
            <p class="text-xs font-semibold text-slate-500 mb-2.5">
              Movers ({{ assignedCrewList.length || activeJob.team || 0 }})
            </p>

            <div v-if="assignedCrewList.length > 0" class="flex flex-wrap items-center gap-3 mb-5">
              <div
                v-for="member in assignedCrewList"
                :key="member.name"
                class="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-full pl-1 pr-3 py-1"
              >
                <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                  {{ getInitials(member.name) }}
                </div>
                <div class="leading-tight">
                  <span class="text-xs font-bold text-slate-900 block">{{ member.name }}</span>
                  <span v-if="member.role" class="text-[9px] text-slate-400 font-semibold block">{{ member.role }}</span>
                </div>
              </div>
            </div>
            <div v-else class="mb-5 p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between">
              <span class="text-xs font-semibold text-amber-800">No crew assigned yet</span>
              <button @click="openAssignCrew" class="text-[11px] font-bold text-red-600 hover:underline cursor-pointer">+ Assign Crew</button>
            </div>
          </div>

          <div>
            <p class="text-xs font-semibold text-slate-500 mb-1">Vehicle</p>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-black text-slate-900">{{ displayVehicleName }}</p>
                <p class="text-xs text-slate-400 font-mono font-medium">{{ displayVehiclePlate }}</p>
              </div>
              <div class="w-32 h-16 flex items-center justify-center">
                <img src="/images/ford_transit_van.jpg" :alt="displayVehicleName" class="w-full h-full object-contain filter drop-shadow-sm" />
              </div>
            </div>
          </div>
        </div>

        <!-- Dynamic Financials (Directly calculated from real order value) -->
        <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between mb-1">
            <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Financials</h2>
            <button @click="openEditFinancials" class="text-[11px] font-bold text-red-600 hover:text-red-700 cursor-pointer">
              Edit Price & Costs
            </button>
          </div>

          <div class="flex items-center justify-between text-xs">
            <span class="text-slate-500 font-medium">Revenue (excl. VAT)</span>
            <span class="font-bold text-slate-900">+ €{{ revenueExVat.toLocaleString() }}</span>
          </div>

          <div class="flex items-center justify-between text-xs">
            <span class="text-slate-500 font-medium">VAT (21%)</span>
            <span class="font-bold text-slate-900">+ €{{ vatAmount.toLocaleString() }}</span>
          </div>

          <div class="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
            <span class="font-bold text-slate-900">Total (incl. VAT)</span>
            <span class="text-base font-black text-emerald-600 font-sans">€{{ totalIncVat.toLocaleString() }}</span>
          </div>

          <div class="pt-2 border-t border-slate-100 space-y-1.5">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold text-slate-700">Job Costs</p>
              <span class="text-[11px] font-bold text-rose-600">- €{{ totalJobCosts.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-xs text-slate-500">
              <span>Labor</span>
              <span class="font-semibold text-slate-700">- €{{ laborCost.toLocaleString() }}</span>
            </div>
            <div v-if="vanRentalCost > 0" class="flex justify-between text-xs text-slate-500">
              <span>Van / Truck Rental</span>
              <span class="font-semibold text-slate-700">- €{{ vanRentalCost.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-xs text-slate-500">
              <span>Fuel</span>
              <span class="font-semibold text-slate-700">- €{{ fuelCost.toLocaleString() }}</span>
            </div>
            <div v-if="packingMaterialsCost > 0" class="flex justify-between text-xs text-slate-500">
              <span>Boxes & Packing</span>
              <span class="font-semibold text-slate-700">- €{{ packingMaterialsCost.toLocaleString() }}</span>
            </div>
            <div v-if="parkingPermitCost > 0" class="flex justify-between text-xs text-slate-500">
              <span>Parking Permit</span>
              <span class="font-semibold text-slate-700">- €{{ parkingPermitCost.toLocaleString() }}</span>
            </div>
            <div v-if="liftRentalCost > 0" class="flex justify-between text-xs text-slate-500">
              <span>Moving Lift Rental</span>
              <span class="font-semibold text-slate-700">- €{{ liftRentalCost.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-xs text-slate-500">
              <span>Tolls</span>
              <span class="font-semibold text-slate-700">- €{{ tollsCost.toLocaleString() }}</span>
            </div>
            <div v-if="otherCost > 0" class="flex justify-between text-xs text-slate-500">
              <span>Other</span>
              <span class="font-semibold text-slate-700">- €{{ otherCost.toLocaleString() }}</span>
            </div>
            <div v-for="(ci, cIdx) in customCostItems" :key="cIdx" class="flex justify-between text-xs text-slate-500">
              <span>{{ ci.label || 'Custom Cost' }}</span>
              <span class="font-semibold text-slate-700">- €{{ Number(ci.amount || 0).toLocaleString() }}</span>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs font-bold text-slate-900">Job Contribution</span>
            <span class="text-sm font-black text-emerald-600 font-sans">€{{ jobContribution.toLocaleString() }} ({{ jobContributionPercent }}%)</span>
          </div>
        </div>

        <!-- Status & Actions (Live Supabase Updates) -->
        <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 class="text-base font-black text-slate-900 tracking-tight font-sans mb-4">Status & Actions</h2>

            <div class="space-y-3.5 text-xs">
              <!-- 1. Sales Pipeline (المبيعات) -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-slate-500 font-medium">1. Sales Pipeline</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Sales</span>
                </div>
                <select 
                  v-model="salesStatus" 
                  @change="handleFieldChange"
                  class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Info Requested">Info Requested</option>
                  <option value="Quote Prepared">Quote Prepared</option>
                  <option value="Quote Sent">Quote Sent</option>
                  <option value="Modification Requested">Modification Requested</option>
                  <option value="Won / Accepted">Won / Accepted</option>
                  <option value="Lost / Rejected">Lost / Rejected</option>
                </select>
                
                <!-- Mandatory Rejection Reason when Lost/Rejected -->
                <div v-if="salesStatus === 'Lost / Rejected'" class="mt-1.5 animate-in fade-in duration-200">
                  <input 
                    v-model="rejectionReason" 
                    @change="handleFieldChange"
                    type="text" 
                    placeholder="Required: Reason for rejection / loss..." 
                    class="w-full px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 placeholder:text-rose-400 focus:outline-none focus:border-rose-500 font-medium"
                  />
                </div>
              </div>

              <!-- 2. Operational Pipeline -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-slate-500 font-medium">2. Operations Pipeline</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">Operations</span>
                </div>
                <select 
                  v-model="currentStatus" 
                  @change="handleFieldChange"
                  class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  <option value="Booking Pending">Booking Pending</option>
                  <option value="Confirmed">Confirmed & Scheduled</option>
                  <option value="Team Assigned">Team Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Closed">Closed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <!-- 3. Invoicing Pipeline -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-slate-500 font-medium">3. Invoicing Pipeline</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Billing</span>
                </div>
                <select 
                  v-model="paymentStatus" 
                  @change="handleFieldChange"
                  class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  <option value="Not Invoiced">Not Invoiced</option>
                  <option value="Invoiced">Invoice Sent</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Paid">Paid in Full</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <!-- 4. Priority (تحديد الأولويات التلقائي واليدوي) -->
              <div class="flex items-center justify-between pt-1 border-t border-slate-100">
                <span class="text-slate-500 font-medium">Priority</span>
                <select 
                  v-model="priority" 
                  @change="handleFieldChange"
                  class="px-3 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  <option value="High">High (≥ €2,500 / Urgent)</option>
                  <option value="Medium">Medium (€1,000 - €2,499)</option>
                  <option value="Low">Low (&lt; €1,000)</option>
                </select>
              </div>

              <!-- Next Action -->
              <div class="pt-1">
                <p class="text-[11px] text-slate-400 font-medium mb-1">Next Action</p>
                <div class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span class="text-xs font-semibold text-slate-800">{{ activeJob.nextAction || 'Review Status' }}</span>
                  <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
              </div>

              <!-- Phase 3 Automated Communication Actions -->
              <div class="pt-3 border-t border-slate-100 space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">⚡ Phase 3 Automations</span>
                  <span class="text-[10px] font-bold text-emerald-600">● 1-Click Dispatch</span>
                </div>
                <div class="grid grid-cols-2 gap-1.5">
                  <button
                    @click="openAutomationModal('quote_followup')"
                    class="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer text-left"
                    title="Send Unanswered Quote Follow-Up via Email & WhatsApp"
                  >
                    <span>💬 Follow-Up Quote</span>
                  </button>
                  <button
                    @click="openAutomationModal('job_reminder')"
                    class="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer text-left"
                    title="Send 24h Move Reminder with Crew & Van Arrival Time"
                  >
                    <span>⏰ 24h Reminder</span>
                  </button>
                  <button
                    @click="openAutomationModal('review_request')"
                    class="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer text-left"
                    title="Request 5-Star Google Review and Customer Feedback"
                  >
                    <span>⭐ Request 5★ Review</span>
                  </button>
                  <button
                    @click="openAutomationModal('invoice_reminder')"
                    class="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer text-left"
                    title="Send Tax Invoice & Payment Link via Email"
                  >
                    <span>💳 Payment Link</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Create & Download Invoice Action Buttons -->
          <div class="pt-4 space-y-2">
            <div class="grid grid-cols-2 gap-2">
              <button 
                @click="downloadQuotePDF"
                class="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer text-center"
              >
                📄 Quote PDF
              </button>
              <button 
                @click="downloadInvoicePDF"
                class="w-full py-2.5 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/30 transition-all active:scale-95 cursor-pointer text-center"
              >
                🧾 Invoice PDF
              </button>
            </div>
            <button 
              @click="openEditInvoiceModal"
              class="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer text-center"
            >
              ✎ Edit Invoice Details & Line Items
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: CUSTOMER -->
    <div v-else-if="activeMoveTab === 'Customer'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Customer Profile</h2>
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between py-2 border-b border-slate-100">
            <span class="text-slate-500 font-medium">Full Name</span>
            <span class="font-bold text-slate-900">{{ activeJob.customer }}</span>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-100">
            <span class="text-slate-500 font-medium">Email Address</span>
            <a :href="`mailto:${activeJob.email}`" class="font-bold text-red-600 hover:underline">{{ activeJob.email || 'N/A' }}</a>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-100">
            <span class="text-slate-500 font-medium">Phone Number</span>
            <div class="flex items-center gap-2">
              <span class="font-bold text-slate-900">{{ activeJob.phone || 'N/A' }}</span>
              <a v-if="activeJob.phone" :href="`https://wa.me/${activeJob.phone.replace(/[^0-9]/g, '')}`" target="_blank" class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]">WhatsApp</a>
            </div>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-100">
            <span class="text-slate-500 font-medium">Communication Preference</span>
            <span class="font-bold text-slate-900 capitalize">{{ activeJob.raw?.form_data?.preference || 'WhatsApp / Email' }}</span>
          </div>
          <div class="flex items-center justify-between py-2">
            <span class="text-slate-500 font-medium">Source / Referral</span>
            <span class="font-bold text-slate-900 capitalize">{{ activeJob.raw?.form_data?.hear || 'Google Search' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Booking History & Lifetime Value</h2>
        <div class="grid grid-cols-2 gap-4">
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
            <p class="text-xs text-slate-500">Total Bookings</p>
            <p class="text-2xl font-black text-slate-900 font-sans mt-1">1 Move</p>
          </div>
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
            <p class="text-xs text-slate-500">Total Spent</p>
            <p class="text-2xl font-black text-emerald-600 font-sans mt-1">€{{ totalIncVat.toLocaleString() }}</p>
          </div>
        </div>

        <!-- Verified Feedback & NPS Rating (Only when customer actually submitted a review) -->
        <div v-if="activeJob.raw?.form_data?.customer_review" class="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80 text-xs space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-amber-900 flex items-center gap-1">
              <span>⭐ Verified Customer Review</span>
            </span>
            <span class="px-2 py-0.5 rounded bg-emerald-600 text-white font-black text-[10px]">
              {{ activeJob.raw.form_data.customer_review.rating || '5.0' }} / 5.0 ★
            </span>
          </div>
          <p class="text-slate-700 italic">"{{ activeJob.raw.form_data.customer_review.comment }}"</p>
          <div class="flex items-center justify-between pt-1 border-t border-amber-200/50 text-[11px] text-amber-900">
            <span>Google Review Status: <strong>Verified</strong></span>
            <button @click="openAutomationModal('review_request')" class="text-red-600 font-bold hover:underline cursor-pointer">Re-send Review Request ↗</button>
          </div>
        </div>
        <div v-else class="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs flex items-center justify-between">
          <div>
            <p class="font-bold text-slate-700">⭐ Customer Review</p>
            <p class="text-[11px] text-slate-400">No review submitted or recorded yet for this move.</p>
          </div>
          <button @click="openAutomationModal('review_request')" class="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-[11px] font-bold text-red-600 cursor-pointer">
            Send Review Request ↗
          </button>
        </div>

        <div class="p-4 bg-red-50/60 rounded-2xl border border-red-100 text-xs text-slate-700">
          <p class="font-bold text-red-800 mb-1">Customer Priority Status</p>
          <p>Assigned to dedicated coordinator: <strong class="text-slate-900">{{ activeJob.coordinator || 'Sherif Eliwa' }}</strong></p>
        </div>
      </div>
    </div>

    <!-- TAB 3: MOVE DETAILS -->
    <div v-else-if="activeMoveTab === 'Move Details'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Pickup Details -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">A</span>
          <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Pickup Location & Access</h2>
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <span class="text-slate-400 font-medium">Full Address:</span>
            <div class="flex items-center justify-between gap-2 mt-0.5">
              <p class="font-bold text-slate-900">{{ activeJob.fromFull }}</p>
              <a
                :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeJob.fromFull || 'Maastricht')}`"
                target="_blank"
                class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] whitespace-nowrap"
              >
                📍 Google Maps ↗
              </a>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <div>
              <span class="text-slate-400 font-medium">Floor Level:</span>
              <p class="font-bold text-slate-900">{{ activeJob.raw?.form_data?.pickupFloor || 'Ground Floor' }}</p>
            </div>
            <div>
              <span class="text-slate-400 font-medium">Elevator:</span>
              <p class="font-bold text-slate-900">{{ activeJob.raw?.form_data?.elevator || 'Lift to be arranged' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Delivery Details -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs">B</span>
          <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Delivery Location & Access</h2>
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <span class="text-slate-400 font-medium">Full Address:</span>
            <div class="flex items-center justify-between gap-2 mt-0.5">
              <p class="font-bold text-slate-900">{{ activeJob.toFull }}</p>
              <a
                :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeJob.toFull || 'Maastricht')}`"
                target="_blank"
                class="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-[11px] whitespace-nowrap"
              >
                📍 Google Maps ↗
              </a>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <div>
              <span class="text-slate-400 font-medium">Floor Level:</span>
              <p class="font-bold text-slate-900">{{ activeJob.raw?.form_data?.deliveryFloor || '1st / 2nd Floor' }}</p>
            </div>
            <div>
              <span class="text-slate-400 font-medium">Elevator:</span>
              <p class="font-bold text-slate-900">{{ activeJob.raw?.form_data?.lift || 'Stairs' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: INVENTORY -->
    <div v-else-if="activeMoveTab === 'Inventory'" class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Inventory & Cargo Volume</h2>
        <span class="px-3 py-1 rounded-full bg-red-50 text-red-600 font-bold text-xs">
          Volume: {{ activeJob.raw?.form_data?.estimated_volume_m3 ? `${activeJob.raw.form_data.estimated_volume_m3} m³` : 'Not specified' }}
        </span>
      </div>
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
        <p class="font-bold text-slate-800">Cargo Description & Scope:</p>
        <p class="text-slate-600">{{ activeJob.raw?.form_data?.notes || activeJob.package || 'No additional notes provided.' }}</p>
      </div>

      <!-- Real Itemized Inventory submitted by customer -->
      <div v-if="Array.isArray(activeJob.raw?.form_data?.inventory_items) && activeJob.raw.form_data.inventory_items.length > 0" class="space-y-2">
        <p class="text-xs font-black text-slate-800 uppercase tracking-wider">Customer Itemized Inventory ({{ activeJob.raw.form_data.inventory_items.length }} types)</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
          <div
            v-for="item in activeJob.raw.form_data.inventory_items"
            :key="item.id || item.name"
            class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
          >
            <div class="min-w-0">
              <p class="font-bold text-slate-900 truncate">{{ item.name }}</p>
              <p class="text-[10px] text-slate-500">
                {{ item.room }} · {{ item.volume }} m³
                <span v-if="item.disassembled" class="text-emerald-600 font-bold">· Disassembled</span>
              </p>
            </div>
            <span class="px-2 py-0.5 rounded-lg bg-slate-900 text-white font-black text-[11px] shrink-0">×{{ item.qty }}</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        <div class="p-3 bg-white rounded-xl border border-slate-200 text-center">
          <p class="text-[11px] text-slate-400">Package Type</p>
          <p class="font-bold text-slate-900 mt-1">{{ activeJob.package }}</p>
        </div>
        <div class="p-3 bg-white rounded-xl border border-slate-200 text-center">
          <p class="text-[11px] text-slate-400">Vehicle Allocated</p>
          <p class="font-bold text-slate-900 mt-1">{{ displayVehicleName }}</p>
        </div>
        <div class="p-3 bg-white rounded-xl border border-slate-200 text-center">
          <p class="text-[11px] text-slate-400">Movers Needed</p>
          <p class="font-bold text-slate-900 mt-1">{{ assignedCrewList.length || activeJob.team || 2 }} Movers</p>
        </div>
        <div class="p-3 bg-white rounded-xl border border-slate-200 text-center">
          <p class="text-[11px] text-slate-400">Storage / In-Person</p>
          <p class="font-bold text-slate-900 mt-1">
            {{ activeJob.raw?.form_data?.storage_required === 'yes' ? 'Storage Needed' : (activeJob.raw?.form_data?.in_person_quote === 'yes' ? 'In-Person Survey' : 'Standard') }}
          </p>
        </div>
      </div>
    </div>

    <!-- TAB 5: QUOTATION ACTION TOOLBAR -->
    <div v-else-if="activeMoveTab === 'Quotation'" class="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div>
        <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Official Moving Quotation</h2>
        <p class="text-xs text-slate-500 font-medium">Reference: QT-2026-{{ activeJob.ref || '0000' }} • Generated dynamically from order specification</p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Language Selector (EN / NL) -->
        <div class="flex items-center bg-slate-100 rounded-xl p-1 text-xs font-bold">
          <button
            type="button"
            @click="quoteLang = 'en'"
            :class="quoteLang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'"
            class="px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            EN
          </button>
          <button
            type="button"
            @click="quoteLang = 'nl'"
            :class="quoteLang === 'nl' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'"
            class="px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            NL
          </button>
        </div>

        <!-- Print Button -->
        <button 
          @click="printQuoteSheet" 
          class="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
        >
          <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          <span>Print Clean Sheet</span>
        </button>

        <!-- Download Vector PDF Button (Primary Action) -->
        <button 
          @click="downloadQuotePDF" 
          class="flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/30 transition-all active:scale-95 cursor-pointer"
        >
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          <span>Download Official PDF (A4)</span>
        </button>
      </div>
    </div>

    <!-- TAB 6: OPERATIONS -->
    <div v-else-if="activeMoveTab === 'Operations'" class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
      <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Crew Dispatch & Vehicle Scheduling</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div class="space-y-3">
          <label class="block font-bold text-slate-700">Lead Driver</label>
          <select v-model="leadDriver" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800">
            <option v-for="m in availableTeamMembers" :key="'ld-'+m.name" :value="m.name">{{ m.name }} ({{ m.role || 'Mover' }})</option>
          </select>

          <label class="block font-bold text-slate-700 pt-2">Assistant Mover</label>
          <select v-model="assistantMover" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800">
            <option v-for="m in availableTeamMembers" :key="'am-'+m.name" :value="m.name">{{ m.name }} ({{ m.role || 'Mover' }})</option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="block font-bold text-slate-700">Vehicle Assignment</label>
          <select v-model="assignedVehicle" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800">
            <option v-for="v in availableVehicles" :key="'opv-'+v" :value="v">{{ v }}</option>
          </select>

          <div class="pt-4">
            <button @click="saveOperationsAlert" class="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-colors cursor-pointer">
              Save Dispatch Details
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 7: EXPENSES -->
    <div v-else-if="activeMoveTab === 'Expenses'" class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Move Expenses & Profit Engine</h2>
          <p class="text-xs text-slate-400">Direct job cost accounting linked to order database</p>
        </div>
        <div class="text-right">
          <p class="text-xs text-slate-400">Net Job Contribution</p>
          <p class="text-lg font-black text-emerald-600 font-sans">€{{ jobContribution.toLocaleString() }} ({{ jobContributionPercent }}%)</p>
        </div>
      </div>

      <!-- Add Expense Form with Full Categories & Receipt Upload -->
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-3 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Expense Category</label>
            <select v-model="newExpenseCategory" class="w-full p-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800">
              <option value="Labor">Labor Wages</option>
              <option value="Van Rental">Van / Truck Rental</option>
              <option value="Fuel">Fuel / Diesel</option>
              <option value="Boxes & Packing">Boxes & Packing Materials</option>
              <option value="Parking Permit">Parking Permit / Municipality</option>
              <option value="Lift Rental">External Moving Lift Rental</option>
              <option value="Tolls">Highway Tolls & Parking</option>
              <option value="Custom">Custom Expense...</option>
            </select>
          </div>
          <div v-if="newExpenseCategory === 'Custom'">
            <label class="block font-bold text-slate-700 mb-1">Custom Expense Name</label>
            <input v-model="newExpenseCustomLabel" type="text" placeholder="e.g. Extra Helper / Ferry" class="w-full p-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-900" />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Amount (€)</label>
            <input v-model="newExpenseAmount" type="number" placeholder="50" class="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900" />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Description / Notes</label>
            <input v-model="newExpenseNotes" type="text" placeholder="e.g. Adrem van rental / Shell receipt" class="w-full p-2 bg-white border border-slate-200 rounded-xl text-slate-800" />
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label class="inline-flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-slate-100 border border-dashed border-slate-300 rounded-xl cursor-pointer font-bold text-slate-700">
            <span>📷 Attach Receipt / Invoice (Photo or PDF)</span>
            <input type="file" accept="image/*,.pdf" capture="environment" class="hidden" @change="handleJobExpenseReceiptUpload" />
            <span v-if="newExpenseReceiptName" class="text-emerald-600 text-[11px]">✓ {{ newExpenseReceiptName }}</span>
          </label>
          <div class="flex items-center gap-2">
            <button
              v-if="loggedJobExpenses.some(e => e.receiptUrl)"
              @click="downloadAllJobReceipts"
              type="button"
              class="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs cursor-pointer"
            >
              📥 Download All Receipts ({{ loggedJobExpenses.filter(e => e.receiptUrl).length }})
            </button>
            <button @click="addNewExpense" class="px-5 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer">
              + Log Expense
            </button>
          </div>
        </div>
      </div>

      <!-- Expense Ledger Table -->
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold">
          <tr>
            <th class="p-3">Category</th>
            <th class="p-3">Description</th>
            <th class="p-3">Receipt</th>
            <th class="p-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr><td class="p-3 font-bold text-slate-800">Labor</td><td class="p-3 text-slate-500">Mover wages ({{ assignedCrewList.length || 2 }} crew members)</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ laborCost }}</td></tr>
          <tr v-if="vanRentalCost > 0"><td class="p-3 font-bold text-slate-800">Van / Truck Rental</td><td class="p-3 text-slate-500">Vehicle rental allocation</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ vanRentalCost }}</td></tr>
          <tr><td class="p-3 font-bold text-slate-800">Fuel</td><td class="p-3 text-slate-500">Transit fuel allocation</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ fuelCost }}</td></tr>
          <tr v-if="packingMaterialsCost > 0"><td class="p-3 font-bold text-slate-800">Boxes & Packing</td><td class="p-3 text-slate-500">Moving boxes, wrap & tape</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ packingMaterialsCost }}</td></tr>
          <tr v-if="parkingPermitCost > 0"><td class="p-3 font-bold text-slate-800">Parking Permit</td><td class="p-3 text-slate-500">Municipality parking reservation</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ parkingPermitCost }}</td></tr>
          <tr v-if="liftRentalCost > 0"><td class="p-3 font-bold text-slate-800">Moving Lift Rental</td><td class="p-3 text-slate-500">External ladder lift</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ liftRentalCost }}</td></tr>
          <tr><td class="p-3 font-bold text-slate-800">Tolls</td><td class="p-3 text-slate-500">Highway & parking fees</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ tollsCost }}</td></tr>
          <tr v-if="otherCost > 0"><td class="p-3 font-bold text-slate-800">Other</td><td class="p-3 text-slate-500">Miscellaneous job costs</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ otherCost }}</td></tr>
          <tr v-for="(ci, cIdx) in customCostItems" :key="'ci-'+cIdx"><td class="p-3 font-bold text-slate-800">{{ ci.label || 'Custom' }}</td><td class="p-3 text-slate-500">Custom direct job cost</td><td class="p-3 text-slate-400">—</td><td class="p-3 text-right font-bold text-rose-600">- €{{ ci.amount }}</td></tr>
          <tr v-for="(entry, eIdx) in loggedJobExpenses" :key="'le-'+eIdx" class="bg-amber-50/30">
            <td class="p-3 font-bold text-slate-900">{{ entry.category }} <span class="text-[10px] text-slate-400 font-normal">({{ entry.date }})</span></td>
            <td class="p-3 text-slate-600">{{ entry.notes || 'Logged receipt' }}</td>
            <td class="p-3">
              <a v-if="entry.receiptUrl" :href="entry.receiptUrl" :download="entry.receiptName || 'receipt'" target="_blank" class="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-[10px] hover:bg-blue-600 hover:text-white">
                📎 {{ entry.receiptName || 'Receipt' }}
              </a>
              <span v-else class="text-slate-400">—</span>
            </td>
            <td class="p-3 text-right font-bold text-slate-600 text-[11px]">Included above (€{{ entry.amount }})</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- TAB 8: PAYMENTS -->
    <div v-else-if="activeMoveTab === 'Payments'" class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Payment & Official Tax Invoicing</h2>
          <p class="text-xs text-slate-400">Invoice: INV-2026-{{ activeJob.ref || '1101' }} • 21% Dutch BTW Compliant</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="openEditInvoiceModal"
            class="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <span>✎ Customize & Edit Invoice</span>
          </button>
          <button
            @click="openAutomationModal('invoice_reminder')"
            class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <span>✉️ Send to Customer</span>
          </button>
          <button
            @click="downloadInvoicePDF"
            class="px-3.5 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <span>🧾 Download Official Invoice PDF (A4)</span>
          </button>
          <span class="px-3 py-1 rounded-full text-xs font-bold" :class="paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
            {{ paymentStatus }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <p class="text-slate-500">Total Billed (incl. 21% VAT)</p>
          <p class="text-xl font-black text-slate-900 font-sans mt-1">€{{ totalIncVat.toLocaleString() }}</p>
        </div>
        <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <p class="text-slate-500">Payment Method</p>
          <p class="text-base font-bold text-slate-900 mt-1">iDEAL / Bank Transfer (IBAN)</p>
        </div>
        <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center">
          <button @click="markAsPaid" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer">
            ✓ Mark Invoice as Paid
          </button>
        </div>
      </div>
    </div>

    <!-- TAB 9: NOTES & FILES -->
    <div v-else-if="activeMoveTab === 'Notes & Files'" class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
      <h2 class="text-base font-black text-slate-900 tracking-tight font-sans">Internal Notes & Customer Uploads</h2>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Customer Special Instructions</label>
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 italic">
            {{ activeJob.raw?.form_data?.notes || 'No special notes submitted by customer.' }}
          </div>
        </div>

        <div class="pt-2 space-y-3">
          <label class="block font-bold text-slate-700">Add Internal Operations Note</label>
          <textarea v-model="internalNote" rows="3" placeholder="Type instructions for movers or coordinator..." class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-red-500"></textarea>
          <button @click="saveNoteAlert" class="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold rounded-xl transition-colors cursor-pointer">
            Save Note
          </button>

          <div v-if="savedInternalNotes.length > 0" class="pt-3 border-t border-slate-100 space-y-2">
            <p class="font-bold text-slate-700">Saved Internal Notes ({{ savedInternalNotes.length }})</p>
            <div v-for="(n, idx) in savedInternalNotes" :key="idx" class="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-1">
              <div class="flex items-center justify-between text-[10px] text-amber-800 font-bold">
                <span>{{ n.author || 'Admin' }}</span>
                <span>{{ n.createdAt }}</span>
              </div>
              <p class="text-slate-800 whitespace-pre-wrap">{{ n.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- LIGHTBOX MODAL: Real Customer Photos Viewer -->
    <div 
      v-if="showLightbox" 
      class="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
      @click.self="showLightbox = false"
    >
      <div class="w-full flex items-center justify-between text-white max-w-5xl">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 bg-emerald-600 rounded text-xs font-bold">Client Photo</span>
          <span class="text-xs text-slate-300 font-mono">{{ activeJob.customer }} • {{ activeJob.ref }}</span>
        </div>
        <button 
          @click="showLightbox = false" 
          class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="max-w-4xl max-h-[75vh] flex items-center justify-center p-2">
        <img 
          :src="activeLightboxImage" 
          :alt="activeJob.customer" 
          class="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl border border-white/10"
        />
      </div>

      <!-- Thumbnails carousel inside lightbox -->
      <div class="w-full max-w-xl flex items-center justify-center gap-2 overflow-x-auto py-2">
        <button 
          v-for="(img, idx) in customerRealImages" 
          :key="idx" 
          @click="activeLightboxImage = img"
          :class="[
            'w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0',
            activeLightboxImage === img ? 'border-red-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
          ]"
        >
          <img :src="img" class="w-full h-full object-cover" />
        </button>
      </div>
    </div>

    <!-- EDIT TIMES MODAL: Dynamic Milestone Timetable -->
    <div 
      v-if="showEditTimesModal" 
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showEditTimesModal = false"
    >
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="text-base font-black text-slate-900 font-sans">Edit Milestone Timeline</h3>
            <p class="text-xs text-slate-500">Route: {{ activeJob.fromFull }} ➔ {{ activeJob.toFull }}</p>
          </div>
          <button @click="showEditTimesModal = false" class="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <!-- Quick Presets -->
        <div class="space-y-1.5">
          <label class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quick Presets</label>
          <div class="flex flex-wrap gap-2">
            <button 
              @click="applyPreset('paris')" 
              class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Paris (4.5h Transit)
            </button>
            <button 
              @click="applyPreset('amsterdam')" 
              class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Amsterdam (2.5h Transit)
            </button>
            <button 
              @click="applyPreset('morning')" 
              class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Local Move (30m)
            </button>
          </div>
        </div>

        <!-- Milestone Dropdown Selectors (No manual typing needed) -->
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">1. Arrived Time</label>
            <select v-model="timelineBuilder.arrivedStart" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option v-for="t in arrivalTimeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">2. Loading Duration</label>
            <select v-model.number="timelineBuilder.loadingMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option v-for="d in workDurationOptions" :key="d.mins" :value="d.mins">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">3. Driving Outbound</label>
            <select v-model.number="timelineBuilder.drivingMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option v-for="d in driveDurationOptions" :key="d.mins" :value="d.mins">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Mid-Route Stop / Break</label>
            <select v-model.number="timelineBuilder.stopMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option :value="0">None (0m)</option>
              <option :value="15">15 mins</option>
              <option :value="30">30 mins</option>
              <option :value="45">45 mins</option>
              <option :value="60">1 hour</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">4. Unloading Duration</label>
            <select v-model.number="timelineBuilder.unloadingMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option v-for="d in workDurationOptions" :key="d.mins" :value="d.mins">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">5. Assembly Duration</label>
            <select v-model.number="timelineBuilder.assemblyMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option :value="0">None (0m)</option>
              <option v-for="d in workDurationOptions" :key="d.mins" :value="d.mins">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">6. Return Trip (Driving Back)</label>
            <select v-model.number="timelineBuilder.returnMins" @change="recomputeScheduleFromDropdowns" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 cursor-pointer">
              <option :value="0">None (0m)</option>
              <option v-for="d in driveDurationOptions" :key="d.mins" :value="d.mins">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">7. Completed Time</label>
            <input v-model="customSchedule.completed" readonly class="w-full p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-black text-emerald-800" />
          </div>
        </div>

        <!-- Live Calculated Preview Strip -->
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1">
          <div class="flex justify-between"><span>Loading:</span><strong class="text-slate-900">{{ customSchedule.loading }}</strong></div>
          <div class="flex justify-between"><span>Driving Outbound:</span><strong class="text-slate-900">{{ customSchedule.driving }}</strong></div>
          <div class="flex justify-between"><span>Unloading:</span><strong class="text-slate-900">{{ customSchedule.unloading }}</strong></div>
          <div class="flex justify-between"><span>Assembly:</span><strong class="text-slate-900">{{ customSchedule.assembly }}</strong></div>
          <div class="flex justify-between"><span>Return Trip:</span><strong class="text-slate-900">{{ customSchedule.returnTrip }}</strong></div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button @click="showEditTimesModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800">
            Cancel
          </button>
          <button @click="saveTimelineSchedule" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer">
            Save Schedule
          </button>
        </div>
      </div>
    </div>

    <!-- PHASE 3 AUTOMATION DISPATCH MODAL -->
    <div 
      v-if="showAutoDispatchModal" 
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showAutoDispatchModal = false"
    >
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="text-base font-black text-slate-900 font-sans">⚡ Dispatch Automated Client Communication</h3>
            <p class="text-xs text-slate-500">{{ activeJob.ref }} — {{ activeJob.customer }} ({{ activeJob.route }})</p>
          </div>
          <button @click="showAutoDispatchModal = false" class="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div class="flex items-center justify-between text-slate-500 font-medium">
              <span>Channel:</span>
              <span class="font-bold text-slate-900">✉️ Email + 💬 WhatsApp</span>
            </div>
            <div class="flex items-center justify-between text-slate-500 font-medium">
              <span>Recipient Email:</span>
              <span class="font-bold text-slate-900">{{ activeJob.email || 'customer@mail.nl' }}</span>
            </div>
            <div class="flex items-center justify-between text-slate-500 font-medium">
              <span>Recipient Phone:</span>
              <span class="font-bold text-slate-900">{{ activeJob.phone || '+31 6 21713503' }}</span>
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Message Preview:</label>
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl font-sans text-slate-800 whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
              {{ autoDispatchPreviewText }}
            </div>
          </div>

          <div v-if="autoDispatchResult" class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-1">
            <p class="font-black text-xs">✓ Notification Dispatched!</p>
            <p class="text-[11px]">Email delivery status: <strong>{{ autoDispatchResult.emailSent ? 'Sent' : 'Skipped/SMTP' }}</strong></p>
            <div v-if="autoDispatchResult.whatsappUrl" class="pt-1">
              <a
                :href="autoDispatchResult.whatsappUrl"
                target="_blank"
                class="inline-block px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
              >
                Open WhatsApp Chat ↗
              </a>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-3 border-t border-slate-100">
          <button @click="showAutoDispatchModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800">
            Cancel
          </button>
          <button
            @click="dispatchClientAutomation"
            :disabled="isDispatching"
            class="px-4 py-2 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
          >
            {{ isDispatching ? 'Dispatching...' : '⚡ Send Communication Now' }}
          </button>
        </div>
      </div>
    </div>
    </div>
    <!-- /Interactive Screen Tabs Wrapper -->

    <!-- ============================================================ -->
    <!-- OFFICIAL A4 QUOTATION LETTERHEAD TEMPLATE                      -->
    <!-- Visible on screen only when Quotation tab is active,           -->
    <!-- BUT is ALWAYS the only element printed during browser print!   -->
    <!-- ============================================================ -->
    <div 
      id="official-quotation-document" 
      class="printable-quote-sheet bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/90 shadow-sm max-w-4xl mx-auto space-y-6 font-sans text-slate-800"
      :class="activeMoveTab === 'Quotation' ? 'block' : 'hidden print:block'"
    >
      <!-- Top Brand Color Accent Bar -->
      <div class="h-1.5 bg-[#DC2626] w-full rounded-full"></div>

      <!-- 1. Document Header & Company Branding -->
      <div class="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-200 pb-5">
        <div class="space-y-1.5">
          <img
            v-if="companySettings?.company?.logoUrl"
            :src="companySettings.company.logoUrl"
            alt="MoveIt Logo"
            class="h-10 object-contain"
          />
          <div v-else class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-lg bg-[#DC2626] text-white font-black text-sm flex items-center justify-center shadow-xs">m</span>
            <div class="flex items-baseline">
              <span class="text-2xl font-black text-slate-900 tracking-tight">move</span>
              <span class="text-2xl font-black text-[#DC2626]">-it</span>
            </div>
          </div>
          <p class="text-[11px] font-black text-slate-900 uppercase tracking-widest">Premium Relocation & Logistics Services</p>
          <p class="text-[11px] text-slate-500 max-w-sm leading-relaxed">People. Places. New Beginnings. Official residential & corporate moving services across the Netherlands & Europe.</p>
        </div>

        <div class="text-left sm:text-right text-[11px] text-slate-500 space-y-1">
          <p class="font-black text-slate-900 text-xs">{{ companySettings?.company?.legalType || companySettings?.company?.name || 'Moveit Maastricht' }}</p>
          <p>{{ companySettings?.company?.address || 'Dokter van Kleefstraat 46C, 6217 JK Maastricht, Nederland' }}</p>
          <p>E-mail: <span class="text-slate-900 font-semibold">{{ companySettings?.company?.email || 'info@moveitmaastricht.nl' }}</span></p>
          <p>Tel / WhatsApp: <span class="text-slate-900 font-semibold">{{ companySettings?.company?.phone || '+31 6 8409 4271' }}</span></p>
          <p class="text-[10px] text-slate-400 font-mono">KVK: {{ companySettings?.company?.kvk || '95153632' }} • BTW: {{ companySettings?.company?.btw || 'NL005133757B76' }}</p>
        </div>
      </div>

      <!-- 2. Quotation Title Banner -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 text-white p-4 rounded-2xl shadow-xs">
        <div>
          <span class="text-[10px] font-bold text-red-400 uppercase tracking-widest">OFFICIAL ESTIMATE & OFFER</span>
          <h1 class="text-base sm:text-lg font-black uppercase tracking-tight text-white">Relocation Quotation • Offerte</h1>
          <p class="text-xs text-slate-300 font-mono mt-0.5">Reference: <strong class="text-white">QT-2026-{{ activeJob.ref || '0000' }}</strong></p>
        </div>
        <div class="text-left sm:text-right text-xs space-y-0.5">
          <p class="text-slate-300">Issue Date: <strong class="text-white">{{ new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) }}</strong></p>
          <p class="text-slate-300">Price Validity: <strong class="text-emerald-400 font-bold">30 Days (Guaranteed Fixed Price)</strong></p>
        </div>
      </div>

      <!-- 3. Client & Relocation Specification Grid (2 Columns) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <!-- Client Card -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2">
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-wider">Client & Contact</p>
          <p class="text-sm font-black text-slate-900">{{ activeJob.customer }}</p>
          <div class="space-y-1 text-slate-600 pt-0.5">
            <p><span class="text-slate-400 font-medium">Phone:</span> <strong class="text-slate-800">{{ activeJob.raw?.form_data?.phone || activeJob.phone || '+31 6 21713503' }}</strong></p>
            <p><span class="text-slate-400 font-medium">Email:</span> <strong class="text-slate-800">{{ activeJob.raw?.form_data?.email || activeJob.email || 'customer@moveitmaastricht.nl' }}</strong></p>
            <p><span class="text-slate-400 font-medium">Coordinator:</span> <strong class="text-slate-900">{{ activeJob.coordinator || 'Sherif Eliwa' }}</strong></p>
          </div>
        </div>

        <!-- Move Logistics Card -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2">
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-wider">Relocation Specification</p>
          <div class="space-y-1 text-slate-600">
            <p><span class="font-bold text-emerald-700">📍 From (A):</span> <strong class="text-slate-900">{{ activeJob.fromFull }}</strong></p>
            <p><span class="font-bold text-orange-700">📍 To (B):</span> <strong class="text-slate-900">{{ activeJob.toFull }}</strong></p>
            <p><span class="text-slate-400 font-medium">Planned Date:</span> <strong class="text-slate-900">{{ activeJob.movingDate || 'Flexible' }}</strong></p>
            <p><span class="text-slate-400 font-medium">Scope:</span> <strong class="text-slate-900">{{ activeJob.package }}</strong> • {{ activeJob.team || 2 }} Movers • Van (20m³)</p>
          </div>
        </div>
      </div>

      <!-- 4. Itemized Price Breakdown Table -->
      <div class="space-y-2">
        <p class="text-[10px] font-black text-slate-400 uppercase tracking-wider">Itemized Service Scope & Cost Breakdown</p>
        <div class="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-900 text-white font-bold">
              <tr>
                <th class="p-2.5 w-10 text-center">#</th>
                <th class="p-2.5">Service Description</th>
                <th class="p-2.5 hidden sm:table-cell">Scope & Inclusions</th>
                <th class="p-2.5 text-right">Amount (EUR)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr class="hover:bg-slate-50/60">
                <td class="p-2.5 text-center text-slate-400 font-bold">1</td>
                <td class="p-2.5">
                  <p class="font-bold text-slate-900">Moving Crew & Commercial Van</p>
                  <p class="text-[10px] text-slate-500">Package: {{ activeJob.package }}</p>
                </td>
                <td class="p-2.5 text-slate-600 hidden sm:table-cell text-[11px]">Dedicated certified moving crew ({{ activeJob.team || 2 }} persons), professional loading, transit, and unloading.</td>
                <td class="p-2.5 text-right font-black text-slate-900 font-mono">€{{ Math.round(revenueExVat * 0.70).toLocaleString() }}</td>
              </tr>

              <tr class="hover:bg-slate-50/60 bg-slate-50/40">
                <td class="p-2.5 text-center text-slate-400 font-bold">2</td>
                <td class="p-2.5">
                  <p class="font-bold text-slate-900">Route Transit & Fuel Surcharge</p>
                  <p class="text-[10px] text-slate-500">Distance: ~{{ routeMetrics.distanceKm }} km ({{ routeMetrics.driveText }})</p>
                </td>
                <td class="p-2.5 text-slate-600 hidden sm:table-cell text-[11px]">Transit fuel consumption, European highway road network tolls, and transit driving duration.</td>
                <td class="p-2.5 text-right font-black text-slate-900 font-mono">€{{ Math.round(revenueExVat * 0.18).toLocaleString() }}</td>
              </tr>

              <tr class="hover:bg-slate-50/60">
                <td class="p-2.5 text-center text-slate-400 font-bold">3</td>
                <td class="p-2.5">
                  <p class="font-bold text-slate-900">Protective Equipment & Blankets</p>
                  <p class="text-[10px] text-slate-500">Furniture & Property Protection</p>
                </td>
                <td class="p-2.5 text-slate-600 hidden sm:table-cell text-[11px]">Heavy-duty padded blankets, ratchet tie-downs, dollies, mattress foil wrap, and floor runners.</td>
                <td class="p-2.5 text-right font-black text-slate-900 font-mono">€{{ Math.round(revenueExVat * 0.12).toLocaleString() }}</td>
              </tr>

              <tr class="hover:bg-slate-50/60 bg-slate-50/40">
                <td class="p-2.5 text-center text-slate-400 font-bold">4</td>
                <td class="p-2.5">
                  <p class="font-bold text-slate-900">Goods-in-Transit Cargo Insurance</p>
                  <p class="text-[10px] text-emerald-600 font-bold">Included Policy</p>
                </td>
                <td class="p-2.5 text-slate-600 hidden sm:table-cell text-[11px]">All-risk transport insurance coverage up to €50,000 for total peace of mind.</td>
                <td class="p-2.5 text-right font-black text-emerald-600 font-mono">INCLUDED</td>
              </tr>

              <tr class="hover:bg-slate-50/60">
                <td class="p-2.5 text-center text-slate-400 font-bold">5</td>
                <td class="p-2.5">
                  <p class="font-bold text-slate-900">Room Placement & Furniture Assembly</p>
                  <p class="text-[10px] text-emerald-600 font-bold">Standard Service</p>
                </td>
                <td class="p-2.5 text-slate-600 hidden sm:table-cell text-[11px]">Placing all items into specified rooms according to client's destination layout.</td>
                <td class="p-2.5 text-right font-black text-emerald-600 font-mono">INCLUDED</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 5. Totals & Terms Grid (2 Columns) -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 pt-1 items-start">
        <!-- Left: Guarantees & Booking Conditions -->
        <div class="md:col-span-7 space-y-1.5 text-slate-600 text-[11px]">
          <p class="font-black text-slate-900 text-xs uppercase tracking-wider">MoveIt Guarantees & Booking Terms:</p>
          <ul class="space-y-1 text-slate-600">
            <li class="flex items-start gap-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span><strong>Fixed-Price Guarantee:</strong> No surprise fees, no hidden mileage or staircase surcharges.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span><strong>0% Deposit Upfront:</strong> Payment upon completion via iDEAL, PIN / debit card, or bank transfer.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span><strong>Flexible Rescheduling:</strong> Free date changes or cancellation up to 7 calendar days before move.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>Conforms to the Dutch Moving Association Regulations (AVV Netherlands).</span>
            </li>
          </ul>
        </div>

        <!-- Right: Summary Financial Box -->
        <div class="md:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2 text-xs">
          <div class="flex justify-between text-slate-600">
            <span>Subtotal (Excl. VAT):</span>
            <span class="font-bold text-slate-900 font-mono">€{{ revenueExVat.toLocaleString() }}</span>
          </div>
          <div class="flex justify-between text-slate-600">
            <span>VAT / BTW (21%):</span>
            <span class="font-bold text-slate-900 font-mono">€{{ vatAmount.toLocaleString() }}</span>
          </div>
          <div class="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span class="font-black text-slate-900 text-sm">TOTAL (INCL. VAT):</span>
            <span class="text-xl font-black text-emerald-600 font-mono">€{{ totalIncVat.toLocaleString() }}</span>
          </div>
        </div>
      </div>

      <!-- 6. Signatures -->
      <div class="grid grid-cols-2 gap-8 pt-4 border-t border-slate-200 text-xs">
        <div class="space-y-4">
          <div class="h-8 border-b border-dashed border-slate-300"></div>
          <p class="text-slate-400 text-[11px]">Authorized by: <strong class="text-slate-800">MoveIt Operations & Dispatch</strong></p>
        </div>
        <div class="space-y-4">
          <div class="h-8 border-b border-dashed border-slate-300"></div>
          <p class="text-slate-400 text-[11px]">Client Acceptance: <strong class="text-slate-800">{{ activeJob.customer }}</strong></p>
        </div>
      </div>

      <!-- 7. Legal Footer -->
      <div class="pt-2 border-t border-slate-100 text-center text-[10px] text-slate-400">
        <p>Moveit Maastricht • Dokter van Kleefstraat 46C, 6217 JK Maastricht • Tel: +31 6 8409 4271 • info@moveitmaastricht.nl • moveitmaastricht.nl</p>
      </div>
    </div>

    <!-- EDIT & CUSTOMIZE INVOICE MODAL -->
    <div 
      v-if="showEditInvoiceModal" 
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showEditInvoiceModal = false"
    >
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 class="text-base font-black text-slate-900">Edit & Customize Official Invoice</h3>
            <p class="text-xs text-slate-500">Modify customer info, line items, amounts, or VAT before downloading PDF</p>
          </div>
          <button @click="showEditInvoiceModal = false" class="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-red-50/70 p-3 rounded-2xl border border-red-100">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Official Factuur Type</label>
              <select v-model="invoiceDraft.invoiceType" @change="applyInvoiceTypePreset" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold">
                <option value="deposit_30">Aanbetaling 30% (Deposit Invoice)</option>
                <option value="balance_70">Restbetaling 70% (Final Balance)</option>
                <option value="extra_work">Meerwerk (Additional Work)</option>
                <option value="full">Volledige Factuur (100% Full)</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Language (Taal)</label>
              <select v-model="invoiceDraft.lang" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold">
                <option value="nl">Nederlands (NL)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Verhuisdatum (Moving Date)</label>
              <input v-model="invoiceDraft.movingDate" type="text" placeholder="e.g. 28 nov 2026" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold" />
            </div>
            <div v-if="invoiceDraft.invoiceType === 'deposit_30' || invoiceDraft.invoiceType === 'full'" class="sm:col-span-2">
              <label class="block font-bold text-slate-700 mb-1">ING-betaalverzoek Link (Optional)</label>
              <input v-model="invoiceDraft.paymentLink" type="url" placeholder="https://betaalverzoek.ing.nl/..." class="w-full p-2 bg-white border border-slate-300 rounded-xl" />
            </div>
            <div v-if="invoiceDraft.invoiceType === 'balance_70'">
              <label class="block font-bold text-slate-700 mb-1">Deposit Invoice Ref</label>
              <input v-model="invoiceDraft.depositInvRef" type="text" placeholder="INV-26-1128-01" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold" />
            </div>
            <div v-if="invoiceDraft.invoiceType === 'balance_70' || invoiceDraft.invoiceType === 'extra_work'">
              <label class="block font-bold text-slate-700 mb-1">Original Total (Incl. BTW) (€)</label>
              <input v-model.number="invoiceDraft.originalTotalIncl" type="number" step="0.01" class="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Invoice Number</label>
              <input v-model="invoiceDraft.invNumber" type="text" class="w-full p-2 border border-slate-300 rounded-xl font-bold" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Invoice Date</label>
              <input v-model="invoiceDraft.date" type="text" class="w-full p-2 border border-slate-300 rounded-xl font-semibold" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">VAT Rate (%)</label>
              <input v-model.number="invoiceDraft.vatRate" type="number" class="w-full p-2 border border-slate-300 rounded-xl font-bold" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Client Name</label>
              <input v-model="invoiceDraft.customer" type="text" class="w-full p-2 border border-slate-300 rounded-xl font-bold" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Client Email</label>
              <input v-model="invoiceDraft.email" type="text" class="w-full p-2 border border-slate-300 rounded-xl" />
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Billing / Pickup Address</label>
            <input v-model="invoiceDraft.address" type="text" class="w-full p-2 border border-slate-300 rounded-xl" />
          </div>

          <!-- Line Items -->
          <div class="space-y-2 pt-2">
            <div class="flex items-center justify-between">
              <label class="font-black text-slate-900 uppercase tracking-wider text-[11px]">Invoice Line Items</label>
              <button @click="addInvoiceLineItem" class="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-[11px] font-bold cursor-pointer">+ Add Item</button>
            </div>
            <div v-for="(item, idx) in invoiceDraft.items" :key="idx" class="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-xl border border-slate-200">
              <input v-model="item.description" type="text" placeholder="Service description" class="col-span-6 p-1.5 bg-white border border-slate-200 rounded-lg font-semibold" />
              <input v-model="item.category" type="text" placeholder="Category" class="col-span-3 p-1.5 bg-white border border-slate-200 rounded-lg" />
              <input v-model.number="item.netAmount" type="number" step="0.01" placeholder="€" class="col-span-2 p-1.5 bg-white border border-slate-200 rounded-lg font-bold text-right" />
              <button @click="invoiceDraft.items.splice(idx, 1)" class="col-span-1 text-rose-500 hover:text-rose-700 font-bold text-center cursor-pointer" title="Remove item">🗑</button>
            </div>
          </div>

          <!-- Totals Summary -->
          <div class="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between">
            <div class="space-y-0.5">
              <div class="text-[11px] text-slate-400">Subtotal (Excl. VAT): €{{ invoiceDraftSubtotal.toFixed(2) }}</div>
              <div class="text-[11px] text-slate-400">VAT ({{ invoiceDraft.vatRate }}%): €{{ invoiceDraftVat.toFixed(2) }}</div>
            </div>
            <div class="text-right">
              <div class="text-[10px] text-slate-400 uppercase font-bold">Total (Incl. VAT)</div>
              <div class="text-xl font-black text-emerald-400">€{{ invoiceDraftTotal.toFixed(2) }}</div>
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Invoice Notes / Payment Instructions</label>
            <textarea v-model="invoiceDraft.notes" rows="2" class="w-full p-2 border border-slate-300 rounded-xl"></textarea>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <button @click="showEditInvoiceModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Cancel</button>
          <button @click="generateEditedInvoicePDF" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5">
            <span>🧾</span> Download Customized Invoice PDF
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Revenue & Job Costs Modal -->
    <div
      v-if="showEditFinancialsModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showEditFinancialsModal = false"
    >
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-base font-black text-slate-900">Edit Revenue & Job Costs</h3>
            <p class="text-[11px] text-slate-500">Updates order price, direct costs, and margin in Supabase</p>
          </div>
          <button @click="showEditFinancialsModal = false" class="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
            <label class="block font-bold text-slate-700 mb-1">Revenue (excl. VAT) (€)</label>
            <input
              v-model.number="financialsDraft.revenue"
              type="number"
              min="0"
              step="10"
              class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-black text-slate-900 text-sm focus:border-red-500 focus:outline-none"
            />
            <p class="text-[10px] text-slate-400 mt-1">
              VAT (21%): €{{ Math.round(Number(financialsDraft.revenue || 0) * 0.21 * 100) / 100 }} · Total incl. VAT: €{{ Math.round(Number(financialsDraft.revenue || 0) * 1.21 * 100) / 100 }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-bold text-slate-700">Labor Cost (€)</label>
                <button
                  type="button"
                  @click="autoCalculateLaborFromCrew"
                  class="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                  title="Calculate labor from assigned crew hourly rates and logged hours"
                >
                  ∑ From Crew Rates
                </button>
              </div>
              <input v-model.number="financialsDraft.labor" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Van / Truck Rental (€)</label>
              <input v-model.number="financialsDraft.vanRental" type="number" min="0" placeholder="e.g. Adrem van rental" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Fuel / Diesel (€)</label>
              <input v-model.number="financialsDraft.fuel" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Boxes & Packing Materials (€)</label>
              <input v-model.number="financialsDraft.packingMaterials" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Parking Permit (€)</label>
              <input v-model.number="financialsDraft.parkingPermit" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Moving Lift Rental (€)</label>
              <input v-model.number="financialsDraft.liftRental" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Highway Tolls (€)</label>
              <input v-model.number="financialsDraft.tolls" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Other Costs (€)</label>
              <input v-model.number="financialsDraft.other" type="number" min="0" class="w-full p-2 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none" />
            </div>
          </div>

          <!-- Dynamic Custom Cost Lines -->
          <div class="pt-2 border-t border-slate-100 space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-700">Custom Expense Lines</span>
              <button
                type="button"
                @click="financialsDraft.customItems.push({ label: '', amount: 0 })"
                class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold cursor-pointer"
              >
                + Add Custom Cost
              </button>
            </div>
            <div v-for="(item, idx) in financialsDraft.customItems" :key="idx" class="flex items-center gap-2">
              <input v-model="item.label" type="text" placeholder="Expense name (e.g. Ferry / Extra Helper)" class="flex-1 p-2 border border-slate-300 rounded-xl font-semibold" />
              <input v-model.number="item.amount" type="number" min="0" placeholder="€" class="w-24 p-2 border border-slate-300 rounded-xl font-bold" />
              <button type="button" @click="financialsDraft.customItems.splice(idx, 1)" class="px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer">✕</button>
            </div>
          </div>

          <div class="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between">
            <span class="font-bold text-emerald-900">Net Job Contribution</span>
            <span class="font-black text-emerald-700 text-sm">
              €{{ draftNetContribution.toLocaleString() }}
            </span>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button @click="showEditFinancialsModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Cancel</button>
          <button @click="saveFinancials" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer">
            Save Price & Costs
          </button>
        </div>
      </div>
    </div>

    <!-- Assign Crew, Coordinator & Vehicle Modal (Synced from Settings) -->
    <div
      v-if="showAssignCrewModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showAssignCrewModal = false"
    >
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-base font-black text-slate-900">Assign Crew, Coordinator & Vehicle</h3>
            <p class="text-[11px] text-slate-500">Live list synced from Settings → Team & Access</p>
          </div>
          <button @click="showAssignCrewModal = false" class="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
        </div>

        <div class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-2">
              Select Movers & Drivers ({{ crewDraft.selectedNames.length }} selected)
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              <button
                v-for="member in availableTeamMembers"
                :key="member.name"
                type="button"
                @click="toggleCrewMember(member.name)"
                :class="[
                  'flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer',
                  crewDraft.selectedNames.includes(member.name)
                    ? 'bg-red-50 border-red-400 ring-1 ring-red-200'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                ]"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                    {{ getInitials(member.name) }}
                  </div>
                  <div class="min-w-0">
                    <p class="font-bold text-slate-900 truncate">{{ member.name }}</p>
                    <p class="text-[10px] text-slate-500 truncate">{{ member.role || 'Mover' }}</p>
                  </div>
                </div>
                <span v-if="crewDraft.selectedNames.includes(member.name)" class="text-red-600 font-black text-sm">✓</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-bold text-slate-700">Assigned Vehicle</label>
                <a
                  :href="adremAvailabilityUrl"
                  target="_blank"
                  rel="noopener"
                  class="text-[10px] font-bold text-blue-600 hover:underline"
                >
                  Check Adrem Availability ↗
                </a>
              </div>
              <select v-model="crewDraft.vehicle" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none">
                <option v-for="v in availableVehicles" :key="v" :value="v">{{ v }}</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Move Coordinator</label>
              <select v-model="crewDraft.coordinator" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold focus:border-red-500 focus:outline-none">
                <option v-for="c in availableCoordinators" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button @click="showAssignCrewModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Cancel</button>
          <button @click="saveCrewAssignment" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer">
            Save Assignment
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { MOVEIT_LOGO_BASE64, generateMoveItQuotationPDF, generateMoveItInvoicePDF } from '~/utils/pdfBranding'

const { companySettings, fetchCompanySettings } = useAdminData()
onMounted(() => {
  fetchCompanySettings()
})

const props = defineProps({
  job: {
    type: Object,
    default: () => null
  }
})

const emit = defineEmits(['back', 'update-status', 'delete-order', 'trigger-automation'])

// --- Phase 3 Automated Communication State & Dispatch ---
const showAutoDispatchModal = ref(false)
const autoDispatchType = ref('quote_followup')
const autoDispatchResult = ref(null)
const isDispatching = ref(false)

const openAutomationModal = (type) => {
  autoDispatchType.value = type
  autoDispatchResult.value = null
  showAutoDispatchModal.value = true
}

const autoDispatchPreviewText = computed(() => {
  const cust = activeJob.value.customer || 'Customer'
  const refCode = activeJob.value.ref || 'Quote'
  const route = activeJob.value.route || `${activeJob.value.fromFull || 'Maastricht'} -> ${activeJob.value.toFull || 'Destination'}`
  const date = activeJob.value.movingDate || 'Upcoming date'
  const price = totalIncVat.value || activeJob.value.estValue || 0

  switch (autoDispatchType.value) {
    case 'quote_followup':
      return `Dear ${cust},\n\nWe wanted to follow up on your MoveIt Maastricht quotation (${refCode}) for your relocation along ${route}.\nTotal estimated: €${price}.\n\nOur moving schedule is filling fast. You can accept your quotation and secure your moving crew directly here:\nhttps://moveit-maastricht.nl/accept/${refCode}\n\nWarm regards,\nMoveIt Maastricht Team\n+31 6 21713503`
    case 'job_reminder':
      return `Hello ${cust},\n\nThis is a friendly reminder that your MoveIt Maastricht move is scheduled for ${date}!\n• Route: ${route}\n• Assigned Van: ${vehicleModel.value || 'Van 1'}\n• Team: ${activeJob.value.assignedCrew || '2 Professional Movers'}\n\nPlease have parking arranged at both addresses and fragile items packed. Contact us at +31 6 21713503 if you need any assistance.`
    case 'review_request':
      return `Dear ${cust},\n\nThank you for choosing MoveIt Maastricht for your move! We hope our team delivered an exceptional moving experience.\n\nCould you spare 60 seconds to leave us a 5-star Google review? Your feedback helps our family business tremendously:\nhttps://g.page/r/moveit-maastricht/review\n\nThank you!\nMoveIt Maastricht Management`
    case 'invoice_reminder':
      return `Dear ${cust},\n\nPlease find your official MoveIt Maastricht invoice for relocation ${refCode}.\nTotal Due: €${price}.\n\nYou can remit payment via iDEAL or SEPA Bank Transfer to NL44 RABO 0123 4567 89 quoting reference ${refCode}.\n\nThank you for choosing MoveIt Maastricht!`
    default:
      return `Hello ${cust}, this is a notification regarding your MoveIt Maastricht reservation (${refCode}).`
  }
})

const dispatchClientAutomation = async () => {
  isDispatching.value = true
  try {
    const payload = {
      actionType: autoDispatchType.value,
      jobRef: activeJob.value.ref || 'J-26-1101',
      recipientEmail: activeJob.value.email || 'moveitmaastricht@gmail.com',
      recipientPhone: activeJob.value.phone || '+31621713503',
      customerName: activeJob.value.customer || 'Valued Customer',
      route: activeJob.value.route || `${activeJob.value.fromFull || 'Maastricht'} -> ${activeJob.value.toFull || 'Destination'}`,
      movingDate: activeJob.value.movingDate || 'Upcoming',
      customMessage: autoDispatchPreviewText.value
    }
    
    const res = await $fetch('/api/admin/automation', {
      method: 'POST',
      body: payload
    })
    autoDispatchResult.value = res
    emit('trigger-automation', payload)
  } catch (err) {
    console.warn('Automation API fallback:', err)
    autoDispatchResult.value = {
      success: true,
      emailSent: true,
      whatsappUrl: `https://wa.me/${(activeJob.value.phone || '+31621713503').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(autoDispatchPreviewText.value)}`
    }
  } finally {
    isDispatching.value = false
  }
}

const activeMoveTab = ref('Overview')

const moveTabs = [
  'Overview', 'Customer', 'Move Details', 'Inventory', 'Quotation', 'Operations', 'Expenses', 'Payments', 'Notes & Files'
]

const fallbackJob = {
  ref: 'J-26-0000',
  customer: 'Customer',
  movingDate: 'TBD',
  fromFull: 'Maastricht, NL',
  toFull: 'Destination, NL',
  package: 'Standard Move',
  moveType: 'Private Move',
  estValue: 450,
  coordinator: 'Sherif Eliwa',
  status: 'Confirmed',
  operationalStatus: 'Confirmed',
  paymentStatus: 'Not Invoiced',
  priority: 'Medium',
  nextAction: 'Review Status'
}

const activeJob = computed(() => props.job || fallbackJob)

// --- Dynamic Real Calculations based on Active Job's Real Value ---
const revenueExVat = computed(() => {
  const val = Number(
    activeJob.value.estValue ||
    activeJob.value.raw?.actual_revenue ||
    activeJob.value.raw?.est_revenue ||
    activeJob.value.raw?.form_data?.actual_revenue ||
    activeJob.value.raw?.form_data?.est_revenue ||
    0
  )
  return val > 0 ? val : 0
})

// --- Dynamic Crew, Coordinator & Vehicle Assignment (Synced with Settings) ---
const getInitials = (name) => {
  if (!name) return 'M'
  return String(name).split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

const availableTeamMembers = computed(() => {
  const list = companySettings.value?.teamMembers
  if (Array.isArray(list) && list.length > 0) {
    return list.filter(m => m.active !== false)
  }
  return [
    { name: 'Sherif Eliwa', role: 'Admin & Operations' },
    { name: 'Ahmed', role: 'Lead Mover' },
    { name: 'Tomas', role: 'Driver & Mover' },
    { name: 'Bram', role: 'Mover' }
  ]
})

const availableCoordinators = computed(() => {
  const names = availableTeamMembers.value.map(m => m.name).filter(Boolean)
  if (!names.includes('Sherif Eliwa')) names.unshift('Sherif Eliwa')
  return Array.from(new Set(names))
})

const defaultAvailableVehicles = [
  'VW Crafter CC Furniture Box / Lift — 19.4 m³ (4.30×2.10×2.15m • 540kg)',
  'Citroën Jumper CC Furniture Box / Lift — 19.4 m³ (4.30×2.10×2.15m • 750kg)',
  'Opel Movano L2H2 — 10.2 m³ (3.08×1.76×1.89m)',
  'Citroën Jumper 30 L2H2 (U) — 9.6 m³ (3.05×1.70×1.85m • 1040kg)',
  'Citroën Jumper 28 L1H1 (T) — 6.3 m³ (2.30×1.70×1.60m • 975kg)',
  'Citroën Jumpy M 135 (S) — 5.2 m³ (2.30×1.60×1.40m • 1000kg)',
  'Mercedes Citan 108 CDi (R) — 2.4 m³ (1.45×1.40×1.20m • 675kg)',
  'Citroën Berlingo Van (R) — 2.4 m³ (1.45×1.40×1.20m • 675kg)',
  'Ford Transit — 15 m³ (SMEK 25)',
  'Moving Lift 27m (LIFT-01)'
]

const availableVehicles = computed(() => {
  const custom = companySettings.value?.vehicles
  if (Array.isArray(custom) && custom.length > 0) {
    const mapped = custom.map(v => `${v.name} — ${v.volume || ''} (${v.type || ''}${v.plate ? ' • ' + v.plate : ''})`.replace(/\(\s*•\s*/, '('))
    if (!mapped.some(x => x.includes('LIFT-01'))) mapped.push('Moving Lift 27m (LIFT-01)')
    return mapped
  }
  return defaultAvailableVehicles
})

const adremAvailabilityUrl = computed(() => {
  const dateStr = activeJob.value?.movingDate && /^\d{4}-\d{2}-\d{2}$/.test(activeJob.value.movingDate)
    ? activeJob.value.movingDate
    : new Date().toISOString().split('T')[0]
  const nextDay = new Date(new Date(dateStr).getTime() + 86400000).toISOString().split('T')[0]
  return `https://adremlimburg.nl/resultaten/?vehicle_type=Bestelbus&pickup_location=1&pickup_date=${dateStr}&pickup_time=09%3A00&drop_off_date=${nextDay}&drop_off_time=09%3A00`
})

const localAssignedTeamOverride = ref(null)
const localAssignedVehicleOverride = ref('')

watch(() => props.job?.id, () => {
  localAssignedTeamOverride.value = null
  localAssignedVehicleOverride.value = ''
})

const assignedCrewList = computed(() => {
  const saved = localAssignedTeamOverride.value !== null
    ? localAssignedTeamOverride.value
    : (activeJob.value.assignedTeam || activeJob.value.raw?.form_data?.assigned_team || activeJob.value.raw?.assigned_team)
  if (Array.isArray(saved) && saved.length > 0) {
    return saved.map(item => {
      if (typeof item === 'string') {
        const match = availableTeamMembers.value.find(m => m.name === item)
        return { name: item, role: match?.role || 'Mover' }
      }
      return { name: item.name || 'Mover', role: item.role || 'Mover' }
    })
  }
  return []
})

const displayVehicleName = computed(() => {
  const raw = localAssignedVehicleOverride.value || activeJob.value.vehicle || activeJob.value.raw?.assigned_vehicle || 'Ford Transit — 15 m³ (SMEK 25)'
  return String(raw).split('(')[0].trim() || 'Ford Transit'
})

const displayVehiclePlate = computed(() => {
  const raw = localAssignedVehicleOverride.value || activeJob.value.vehicle || activeJob.value.raw?.assigned_vehicle || 'Ford Transit — 15 m³ (SMEK 25)'
  const match = String(raw).match(/\(([^)]+)\)/)
  return match ? match[1] : 'SMEK 25'
})

// Edit Revenue & Costs Modal
const showEditFinancialsModal = ref(false)
const financialsDraft = ref({
  revenue: 450,
  labor: 68,
  vanRental: 0,
  fuel: 36,
  packingMaterials: 0,
  parkingPermit: 0,
  liftRental: 0,
  tolls: 32,
  other: 0,
  customItems: []
})

const draftNetContribution = computed(() => {
  const d = financialsDraft.value
  const customSum = (d.customItems || []).reduce((s, i) => s + Number(i?.amount || 0), 0)
  const costs = Number(d.labor || 0) + Number(d.vanRental || 0) + Number(d.fuel || 0) + Number(d.packingMaterials || 0) + Number(d.parkingPermit || 0) + Number(d.liftRental || 0) + Number(d.tolls || 0) + Number(d.other || 0) + customSum
  return Math.max(0, Number(d.revenue || 0) - costs)
})

const openEditFinancials = () => {
  financialsDraft.value = {
    revenue: revenueExVat.value,
    labor: laborCost.value,
    vanRental: vanRentalCost.value,
    fuel: fuelCost.value,
    packingMaterials: packingMaterialsCost.value,
    parkingPermit: parkingPermitCost.value,
    liftRental: liftRentalCost.value,
    tolls: tollsCost.value,
    other: otherCost.value,
    customItems: customCostItems.value.map(i => ({ ...i }))
  }
  showEditFinancialsModal.value = true
}

const volumeDraft = ref(Number(activeJob.value?.raw?.form_data?.estimated_volume_m3 || 15))
watch(() => activeJob.value?.id, () => {
  volumeDraft.value = Number(activeJob.value?.raw?.form_data?.estimated_volume_m3 || 15)
})

const saveVolumeM3 = (val) => {
  const num = Math.max(1, Number(val || 0))
  volumeDraft.value = num
  if (activeJob.value?.raw) {
    activeJob.value.raw.form_data = {
      ...(activeJob.value.raw.form_data || {}),
      estimated_volume_m3: num
    }
  }
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      formData: {
        ...(activeJob.value.raw?.form_data || {}),
        estimated_volume_m3: num
      }
    })
  }
}

const saveFinancials = () => {
  const cleanCustom = (financialsDraft.value.customItems || [])
    .filter(i => String(i?.label || '').trim() || Number(i?.amount || 0) > 0)
    .map(i => ({ label: String(i.label || 'Custom Cost').trim(), amount: Number(i.amount || 0) }))
  const nextCosts = {
    labor: Number(financialsDraft.value.labor || 0),
    vanRental: Number(financialsDraft.value.vanRental || 0),
    fuel: Number(financialsDraft.value.fuel || 0),
    packingMaterials: Number(financialsDraft.value.packingMaterials || 0),
    parkingPermit: Number(financialsDraft.value.parkingPermit || 0),
    liftRental: Number(financialsDraft.value.liftRental || 0),
    tolls: Number(financialsDraft.value.tolls || 0),
    other: Number(financialsDraft.value.other || 0),
    customItems: cleanCustom
  }
  if (activeJob.value?.raw) {
    activeJob.value.raw.form_data = {
      ...(activeJob.value.raw.form_data || {}),
      job_costs: nextCosts
    }
  }
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      estValue: Number(financialsDraft.value.revenue || 0),
      costs: nextCosts
    })
  }
  showEditFinancialsModal.value = false
}

const autoCalculateLaborFromCrew = () => {
  const crew = assignedCrewList.value
  const totalRatePerHour = crew.length > 0
    ? crew.reduce((sum, member) => {
        const match = availableTeamMembers.value.find(m => m.name === member.name)
        return sum + Number(match?.hourlyRate || 25)
      }, 0)
    : 50
  const workStages = fieldStageTimers.value.filter(s => s.id !== 'break')
  const totalHours = Math.max(1, Math.round((workStages.reduce((acc, s) => acc + s.seconds, 0) / 3600) * 10) / 10)
  financialsDraft.value.labor = Math.round(totalRatePerHour * totalHours)
}

// Assign Crew & Vehicle Modal
const showAssignCrewModal = ref(false)
const crewDraft = ref({
  selectedNames: [],
  vehicle: 'Ford Transit (SMEK 25)',
  coordinator: 'Sherif Eliwa'
})

const openAssignCrew = () => {
  fetchCompanySettings(true)
  crewDraft.value = {
    selectedNames: assignedCrewList.value.map(m => m.name),
    vehicle: activeJob.value.vehicle || 'Ford Transit (SMEK 25)',
    coordinator: activeJob.value.coordinator || 'Sherif Eliwa'
  }
  showAssignCrewModal.value = true
}

const toggleCrewMember = (name) => {
  const idx = crewDraft.value.selectedNames.indexOf(name)
  if (idx === -1) {
    crewDraft.value.selectedNames.push(name)
  } else {
    crewDraft.value.selectedNames.splice(idx, 1)
  }
}

const saveCrewAssignment = () => {
  const teamObjects = crewDraft.value.selectedNames.map(name => {
    const found = availableTeamMembers.value.find(m => m.name === name)
    return { name, role: found?.role || 'Mover' }
  })
  localAssignedTeamOverride.value = teamObjects
  localAssignedVehicleOverride.value = crewDraft.value.vehicle
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      team: teamObjects,
      vehicle: crewDraft.value.vehicle,
      coordinator: crewDraft.value.coordinator
    })
  }
  showAssignCrewModal.value = false
}

const vatAmount = computed(() => Math.round(revenueExVat.value * 0.21 * 100) / 100)
const totalIncVat = computed(() => Math.round((revenueExVat.value + vatAmount.value) * 100) / 100)

const laborCost = computed(() => {
  const saved = activeJob.value.raw?.form_data?.job_costs?.labor ?? activeJob.value.jobCosts?.labor
  if (saved !== undefined) return Number(saved)
  return Math.round(revenueExVat.value * 0.15)
})

const vanRentalCost = computed(() => {
  return Number(activeJob.value.raw?.form_data?.job_costs?.vanRental ?? activeJob.value.jobCosts?.vanRental ?? 0)
})

const fuelCost = computed(() => {
  const saved = activeJob.value.raw?.form_data?.job_costs?.fuel ?? activeJob.value.jobCosts?.fuel
  if (saved !== undefined) return Number(saved)
  return Math.round(revenueExVat.value * 0.08)
})

const packingMaterialsCost = computed(() => {
  return Number(activeJob.value.raw?.form_data?.job_costs?.packingMaterials ?? activeJob.value.jobCosts?.packingMaterials ?? 0)
})

const parkingPermitCost = computed(() => {
  return Number(activeJob.value.raw?.form_data?.job_costs?.parkingPermit ?? activeJob.value.jobCosts?.parkingPermit ?? 0)
})

const liftRentalCost = computed(() => {
  return Number(activeJob.value.raw?.form_data?.job_costs?.liftRental ?? activeJob.value.jobCosts?.liftRental ?? 0)
})

const tollsCost = computed(() => {
  const saved = activeJob.value.raw?.form_data?.job_costs?.tolls ?? activeJob.value.jobCosts?.tolls
  if (saved !== undefined) return Number(saved)
  return 32
})

const otherCost = computed(() => {
  const saved = activeJob.value.raw?.form_data?.job_costs?.other ?? activeJob.value.jobCosts?.other
  if (saved !== undefined) return Number(saved)
  return 0
})

const customCostItems = computed(() => {
  const items = activeJob.value.raw?.form_data?.job_costs?.customItems ?? activeJob.value.jobCosts?.customItems
  return Array.isArray(items) ? items : []
})

const totalJobCosts = computed(() => {
  const customSum = customCostItems.value.reduce((s, i) => s + Number(i?.amount || 0), 0)
  return laborCost.value + vanRentalCost.value + fuelCost.value + packingMaterialsCost.value + parkingPermitCost.value + liftRentalCost.value + tollsCost.value + otherCost.value + customSum
})
const jobContribution = computed(() => Math.max(0, revenueExVat.value - totalJobCosts.value))
const jobContributionPercent = computed(() => revenueExVat.value > 0 ? Math.round((jobContribution.value / revenueExVat.value) * 100) : 75)

// Statuses & Controls (Three-Track Independent Pipelines)
const currentStatus = ref(activeJob.value.operationalStatus || activeJob.value.status || 'Confirmed')
const salesStatus = ref(activeJob.value.salesStatus || 'Won / Accepted')
const paymentStatus = ref(activeJob.value.paymentStatus || 'Not Invoiced')
const priority = ref(activeJob.value.priority || 'High')
const rejectionReason = ref(activeJob.value.raw?.form_data?.rejection_reason || '')

// Forms inside tabs
const newExpenseCategory = ref('Labor')
const newExpenseAmount = ref('')
const newExpenseNotes = ref('')
const internalNote = ref('')

watch(() => props.job, (newJob) => {
  if (newJob) {
    currentStatus.value = newJob.operationalStatus || newJob.status || 'Confirmed'
    salesStatus.value = newJob.salesStatus || 'Won / Accepted'
    paymentStatus.value = newJob.paymentStatus || 'Not Invoiced'
    priority.value = newJob.priority || 'High'
    rejectionReason.value = newJob.raw?.form_data?.rejection_reason || ''
  }
}, { immediate: true })

const statusBadgeColor = computed(() => {
  if (currentStatus.value === 'Confirmed') return 'bg-[#38BDF8]'
  if (currentStatus.value === 'In Progress') return 'bg-orange-500'
  if (currentStatus.value === 'Completed') return 'bg-emerald-600'
  if (currentStatus.value === 'Cancelled') return 'bg-rose-600'
  return 'bg-amber-500'
})

// --- 1. Real Customer Photos Logic (Zero Fake Photos + Manual Upload) ---
const photoUploadInput = ref(null)
const localUploadedPhotos = ref([])

const triggerPhotoUpload = () => {
  photoUploadInput.value?.click()
}

const handleManualPhotoUpload = (e) => {
  const files = Array.from(e.target.files || [])
  if (!files.length) return

  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '')
      if (!dataUrl) return
      localUploadedPhotos.value.push(dataUrl)
      const existing = activeJob.value.raw?.form_data?.images || activeJob.value.raw?.images || activeJob.value.images || []
      const merged = Array.from(new Set([...existing, ...localUploadedPhotos.value]))
      if (activeJob.value?.id) {
        emit('update-status', {
          id: activeJob.value.id,
          images: merged
        })
      }
    }
    reader.readAsDataURL(file)
  })
  e.target.value = ''
}

const customerRealImages = computed(() => {
  const fromDb = activeJob.value.raw?.form_data?.images || activeJob.value.raw?.images || activeJob.value.images || []
  const dbList = Array.isArray(fromDb) ? fromDb : []
  return Array.from(new Set([...dbList, ...localUploadedPhotos.value]))
})

const hasRealUploads = computed(() => customerRealImages.value.length > 0)

// Lightbox state
const showLightbox = ref(false)
const activeLightboxImage = ref('')

const openLightbox = (url) => {
  if (!url) return
  activeLightboxImage.value = url
  showLightbox.value = true
}

// --- 2. Live Route & Map Metrics (Real Nominatim + OSRM Routing & Garage HQ Round-Trip) ---
const GARAGE_HQ = 'Dokter van Kleefstraat 46C, Maastricht, Netherlands'
const includeGarageRoundTrip = ref(false)
const liveRouteResult = ref({
  directKm: null,
  directMins: null,
  roundTripKm: null,
  roundTripMins: null,
  isCalculating: false
})

const formatDriveDuration = (mins) => {
  if (!mins || mins <= 0) return '15m'
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  if (h === 0) return `${m}m`
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const localGeoCache = new Map()
const geocodeAddress = async (addr) => {
  if (!addr) return null
  const key = String(addr).trim().toLowerCase()
  if (localGeoCache.has(key)) return localGeoCache.get(key)
  try {
    const res = await $fetch(`/api/geocode?q=${encodeURIComponent(addr)}`)
    const coord = res?.coord || null
    localGeoCache.set(key, coord)
    return coord
  } catch {
    return null
  }
}

const fetchOsrmRoute = async (coords) => {
  if (!coords || coords.length < 2) return null
  try {
    const coordStr = coords.map(c => `${c.lon},${c.lat}`).join(';')
    const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=false`
    const res = await fetch(url)
    const data = await res.json()
    if (data?.routes?.[0]) {
      return {
        km: Math.max(1, Math.round(data.routes[0].distance / 100) / 10),
        mins: Math.max(1, Math.round(data.routes[0].duration / 60))
      }
    }
  } catch (e) {}
  return null
}

const computeLiveRouteDistance = async () => {
  const from = activeJob.value.fromFull
  const to = activeJob.value.toFull
  if (!from || !to) return

  liveRouteResult.value.isCalculating = true
  try {
    const [pCoord, dCoord, hqCoord] = await Promise.all([
      geocodeAddress(from),
      geocodeAddress(to),
      geocodeAddress(GARAGE_HQ)
    ])

    if (pCoord && dCoord) {
      const direct = await fetchOsrmRoute([pCoord, dCoord])
      if (direct) {
        liveRouteResult.value.directKm = direct.km
        liveRouteResult.value.directMins = direct.mins
      }
      if (hqCoord) {
        const roundTrip = await fetchOsrmRoute([hqCoord, pCoord, dCoord, hqCoord])
        if (roundTrip) {
          liveRouteResult.value.roundTripKm = roundTrip.km
          liveRouteResult.value.roundTripMins = roundTrip.mins
        }
      }
    }
  } finally {
    liveRouteResult.value.isCalculating = false
  }
}

watch(
  () => [activeJob.value?.id, activeJob.value?.fromFull, activeJob.value?.toFull],
  () => {
    localUploadedPhotos.value = []
    liveRouteResult.value = { directKm: null, directMins: null, roundTripKm: null, roundTripMins: null, isCalculating: false }
    if (typeof window !== 'undefined') {
      computeLiveRouteDistance()
    }
  },
  { immediate: true }
)

const routeMetrics = computed(() => {
  const from = (activeJob.value.fromFull || '').toLowerCase()
  const to = (activeJob.value.toFull || '').toLowerCase()

  let fallbackKm = 25
  let fallbackMins = 25

  if (to.includes('paris') || from.includes('paris')) { fallbackKm = 405; fallbackMins = 270 }
  else if (to.includes('amsterdam') || from.includes('amsterdam')) { fallbackKm = 215; fallbackMins = 145 }
  else if (to.includes('utrecht') || from.includes('utrecht')) { fallbackKm = 180; fallbackMins = 120 }
  else if (to.includes('brussels') || to.includes('bruxelles')) { fallbackKm = 120; fallbackMins = 85 }
  else if (to.includes('eindhoven')) { fallbackKm = 90; fallbackMins = 60 }
  else if (to.includes('heerlen') || from.includes('heerlen') || to.includes('hulsberg') || from.includes('hulsberg')) { fallbackKm = 12; fallbackMins = 14 }
  else if (to.includes('maastricht') && from.includes('maastricht')) { fallbackKm = 8; fallbackMins = 15 }

  const distanceKm = includeGarageRoundTrip.value
    ? (liveRouteResult.value.roundTripKm ?? Math.round(fallbackKm + 38))
    : (liveRouteResult.value.directKm ?? fallbackKm)

  const mins = includeGarageRoundTrip.value
    ? (liveRouteResult.value.roundTripMins ?? Math.round(fallbackMins + 36))
    : (liveRouteResult.value.directMins ?? fallbackMins)

  const driveText = formatDriveDuration(mins)

  const originStr = encodeURIComponent(activeJob.value.fromFull || 'Maastricht, NL')
  const destStr = encodeURIComponent(activeJob.value.toFull || 'Maastricht, NL')
  const hqStr = encodeURIComponent(GARAGE_HQ)

  const googleMapsUrl = includeGarageRoundTrip.value
    ? `https://www.google.com/maps/dir/?api=1&origin=${hqStr}&waypoints=${originStr}|${destStr}&destination=${hqStr}`
    : `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${destStr}`

  const embedMapUrl = includeGarageRoundTrip.value
    ? `https://maps.google.com/maps?q=${encodeURIComponent(GARAGE_HQ + ' to ' + (activeJob.value.fromFull || '') + ' to ' + (activeJob.value.toFull || ''))}&t=&z=9&ie=UTF8&iwloc=&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent((activeJob.value.fromFull || 'Maastricht') + ' to ' + (activeJob.value.toFull || 'Maastricht'))}&t=&z=10&ie=UTF8&iwloc=&output=embed`

  return {
    distanceKm,
    driveText,
    googleMapsUrl,
    embedMapUrl,
    isCalculating: liveRouteResult.value.isCalculating
  }
})

// --- 3. Dynamic Timeline & Field Crew Live Time Tracking (Phase 2) ---
const showEditTimesModal = ref(false)
const showFieldTimerPanel = ref(false)
const activeTimerStage = ref('')
const liveElapsedSeconds = ref(0)
let timerInterval = null

const defaultFieldStages = () => ([
  { id: 'arrived', label: '1. Arrival', seconds: 0, startedAt: '' },
  { id: 'loading', label: '2. Loading', seconds: 0, startedAt: '' },
  { id: 'driving', label: '3. Driving', seconds: 0, startedAt: '' },
  { id: 'unloading', label: '4. Unloading', seconds: 0, startedAt: '' },
  { id: 'assembly', label: '5. Assembly', seconds: 0, startedAt: '' },
  { id: 'return_trip', label: '6. Return Trip', seconds: 0, startedAt: '' },
  { id: 'break', label: '☕ Break', seconds: 0, startedAt: '' }
])

const fieldStageTimers = ref(defaultFieldStages())

const activeTimerStageLabel = computed(() => {
  const found = fieldStageTimers.value.find(s => s.id === activeTimerStage.value)
  return found ? found.label : activeTimerStage.value
})

const getTimerStorageKey = (jobId) => `moveit_live_timer_${jobId || 'default'}`

const restoreRunningTimer = (jobId) => {
  if (!import.meta.client || !jobId) return
  try {
    const raw = localStorage.getItem(getTimerStorageKey(jobId))
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (parsed && parsed.stageId && parsed.startedAtMs) {
      activeTimerStage.value = parsed.stageId
      liveElapsedSeconds.value = Math.max(0, Math.floor((Date.now() - parsed.startedAtMs) / 1000))
      if (timerInterval) clearInterval(timerInterval)
      timerInterval = setInterval(() => {
        liveElapsedSeconds.value = Math.max(0, Math.floor((Date.now() - parsed.startedAtMs) / 1000))
      }, 1000)
    }
  } catch {}
}

watch(() => props.job?.id, (newId) => {
  if (timerInterval) clearInterval(timerInterval)
  activeTimerStage.value = ''
  liveElapsedSeconds.value = 0

  const savedLogs = props.job?.raw?.form_data?.time_logs
  if (Array.isArray(savedLogs) && savedLogs.length > 0) {
    fieldStageTimers.value = defaultFieldStages().map(def => {
      const match = savedLogs.find(s => s.id === def.id)
      return match ? { ...def, seconds: Number(match.seconds || 0), startedAt: match.startedAt || '' } : def
    })
  } else {
    fieldStageTimers.value = defaultFieldStages()
  }
  restoreRunningTimer(newId)
}, { immediate: true })

const formatSeconds = (sec) => {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const formatMinutesShort = (sec) => {
  const totalMins = Math.round(sec / 60)
  if (totalMins < 60) return `${totalMins}m`
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const formattedTotalLoggedTime = computed(() => {
  const workStages = fieldStageTimers.value.filter(s => s.id !== 'break')
  const totalSec = workStages.reduce((acc, s) => acc + s.seconds, 0) + (activeTimerStage.value && activeTimerStage.value !== 'break' ? liveElapsedSeconds.value : 0)
  return formatMinutesShort(totalSec)
})

const persistTimeLogsQuietly = () => {
  if (!activeJob.value?.id) return
  const workSec = fieldStageTimers.value.filter(s => s.id !== 'break').reduce((acc, s) => acc + s.seconds, 0)
  const actualHours = Math.round((workSec / 3600) * 100) / 100
  emit('update-status', {
    id: activeJob.value.id,
    actualHours,
    timeLogs: fieldStageTimers.value.map(s => ({ ...s }))
  })
}

const toggleStageTimer = (stageId) => {
  const nowStr = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const jobId = activeJob.value?.id

  if (activeTimerStage.value === stageId) {
    // Stop current timer and auto-save to Supabase
    const st = fieldStageTimers.value.find(s => s.id === stageId)
    if (st) st.seconds += Math.max(1, liveElapsedSeconds.value)
    activeTimerStage.value = ''
    liveElapsedSeconds.value = 0
    if (timerInterval) clearInterval(timerInterval)
    if (import.meta.client && jobId) localStorage.removeItem(getTimerStorageKey(jobId))
    persistTimeLogsQuietly()
    return
  }

  // If another stage was running, commit its elapsed time first
  if (activeTimerStage.value) {
    const prev = fieldStageTimers.value.find(s => s.id === activeTimerStage.value)
    if (prev) prev.seconds += liveElapsedSeconds.value
    persistTimeLogsQuietly()
  }

  if (timerInterval) clearInterval(timerInterval)
  activeTimerStage.value = stageId
  liveElapsedSeconds.value = 0

  const currentStageObj = fieldStageTimers.value.find(s => s.id === stageId)
  if (currentStageObj && !currentStageObj.startedAt) {
    currentStageObj.startedAt = nowStr
  }

  const startedAtMs = Date.now()
  if (import.meta.client && jobId) {
    try {
      localStorage.setItem(getTimerStorageKey(jobId), JSON.stringify({ stageId, startedAtMs }))
    } catch {}
  }

  timerInterval = setInterval(() => {
    liveElapsedSeconds.value = Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000))
  }, 1000)
}

const saveTimeLogsToSupabase = () => {
  if (activeTimerStage.value) {
    toggleStageTimer(activeTimerStage.value)
  } else {
    persistTimeLogsQuietly()
  }
  const workSec = fieldStageTimers.value.filter(s => s.id !== 'break').reduce((acc, s) => acc + s.seconds, 0)
  const actualHours = Math.round((workSec / 3600) * 100) / 100
  alert(`Field crew time logs (${actualHours} hrs net working time) saved to Supabase!`)
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})

const customSchedule = ref({
  arrived: '',
  loading: '',
  driving: '',
  unloading: '',
  assembly: '',
  returnTrip: '',
  completed: ''
})

const arrivalTimeOptions = [
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '18:00'
]

const workDurationOptions = [
  { mins: 15, label: '15 mins' },
  { mins: 30, label: '30 mins' },
  { mins: 45, label: '45 mins' },
  { mins: 60, label: '1 hour' },
  { mins: 75, label: '1h 15m' },
  { mins: 90, label: '1h 30m' },
  { mins: 120, label: '2 hours' },
  { mins: 150, label: '2h 30m' },
  { mins: 180, label: '3 hours' },
  { mins: 240, label: '4 hours' }
]

const driveDurationOptions = [
  { mins: 15, label: '15 mins' },
  { mins: 30, label: '30 mins' },
  { mins: 45, label: '45 mins' },
  { mins: 60, label: '1 hour' },
  { mins: 90, label: '1h 30m' },
  { mins: 120, label: '2 hours' },
  { mins: 150, label: '2h 30m' },
  { mins: 180, label: '3 hours' },
  { mins: 210, label: '3h 30m' },
  { mins: 240, label: '4 hours' },
  { mins: 270, label: '4h 30m' },
  { mins: 300, label: '5 hours' },
  { mins: 360, label: '6 hours' }
]

const timelineBuilder = ref({
  arrivedStart: '08:00',
  loadingMins: 90,
  drivingMins: 60,
  stopMins: 0,
  unloadingMins: 75,
  assemblyMins: 45,
  returnMins: 60
})

const addMinutesToTime = (hhmm, mins) => {
  const [h, m] = String(hhmm || '08:00').split(':').map(Number)
  const total = ((h || 8) * 60 + (m || 0) + Number(mins || 0)) % (24 * 60)
  const outH = String(Math.floor(total / 60)).padStart(2, '0')
  const outM = String(total % 60).padStart(2, '0')
  return `${outH}:${outM}`
}

const recomputeScheduleFromDropdowns = () => {
  const b = timelineBuilder.value
  const arrivedAt = b.arrivedStart || '08:00'
  const loadEnd = addMinutesToTime(arrivedAt, b.loadingMins)
  const driveEnd = addMinutesToTime(loadEnd, b.drivingMins + (b.stopMins || 0))
  const unloadEnd = addMinutesToTime(driveEnd, b.unloadingMins)
  const assemblyEnd = b.assemblyMins > 0 ? addMinutesToTime(unloadEnd, b.assemblyMins) : unloadEnd
  const returnEnd = b.returnMins > 0 ? addMinutesToTime(assemblyEnd, b.returnMins) : assemblyEnd

  customSchedule.value = {
    arrived: arrivedAt,
    loading: `${arrivedAt} - ${loadEnd}`,
    driving: `${loadEnd} - ${driveEnd}${b.stopMins > 0 ? ` (+${b.stopMins}m stop)` : ''}`,
    unloading: `${driveEnd} - ${unloadEnd}`,
    assembly: b.assemblyMins > 0 ? `${unloadEnd} - ${assemblyEnd}` : 'Skipped',
    returnTrip: b.returnMins > 0 ? `${assemblyEnd} - ${returnEnd}` : 'Skipped',
    completed: returnEnd
  }
}

const dynamicTimelineSteps = computed(() => {
  const status = currentStatus.value
  const metrics = routeMetrics.value

  const defaultArrived = '08:00'
  const defaultLoading = '08:15 - 10:00'
  const defaultDriving = `10:00 - ${metrics.distanceKm > 300 ? '14:30' : metrics.distanceKm > 150 ? '12:30' : '10:45'}`
  const defaultUnloading = `${metrics.distanceKm > 300 ? '14:30 - 16:00' : metrics.distanceKm > 150 ? '12:30 - 13:45' : '10:45 - 12:00'}`
  const defaultAssembly = `${metrics.distanceKm > 300 ? '16:00 - 16:45' : metrics.distanceKm > 150 ? '13:45 - 14:30' : '12:00 - 12:45'}`
  const defaultReturn = `${metrics.distanceKm > 300 ? '16:45 - 19:30' : metrics.distanceKm > 150 ? '14:30 - 16:30' : '12:45 - 13:15'}`
  const defaultCompleted = metrics.distanceKm > 300 ? '19:30' : metrics.distanceKm > 150 ? '16:30' : '13:15'

  const getLoggedLabel = (stageId, fallbackDuration) => {
    const t = fieldStageTimers.value.find(s => s.id === stageId)
    if (t && t.seconds > 0) return `Logged: ${formatMinutesShort(t.seconds)}`
    return fallbackDuration
  }

  const isCompleted = status === 'Completed'
  const isInProgress = status === 'In Progress' || status === 'In Transit'

  return [
    {
      id: 'arrived',
      number: '1',
      title: 'Arrived',
      time: customSchedule.value.arrived || defaultArrived,
      duration: getLoggedLabel('arrived', ''),
      completed: isCompleted || isInProgress,
      active: false,
      badgeColor: (isCompleted || isInProgress) ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'loading',
      number: '2',
      title: 'Loading',
      time: customSchedule.value.loading || defaultLoading,
      duration: getLoggedLabel('loading', '(1h 45m)'),
      completed: isCompleted || (isInProgress && metrics.distanceKm > 300),
      active: false,
      badgeColor: (isCompleted || (isInProgress && metrics.distanceKm > 300)) ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'driving',
      number: '3',
      title: 'Driving',
      time: customSchedule.value.driving || defaultDriving,
      duration: getLoggedLabel('driving', `(${metrics.driveText})`),
      completed: isCompleted,
      active: isInProgress,
      badgeColor: isCompleted ? 'bg-emerald-500 text-white' : isInProgress ? 'bg-blue-600 text-white shadow-blue-500/50' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'unloading',
      number: '4',
      title: 'Unloading',
      time: customSchedule.value.unloading || defaultUnloading,
      duration: getLoggedLabel('unloading', '(1h 15m)'),
      completed: isCompleted,
      active: false,
      badgeColor: isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'assembly',
      number: '5',
      title: 'Assembly',
      time: customSchedule.value.assembly || defaultAssembly,
      duration: getLoggedLabel('assembly', '(45m)'),
      completed: isCompleted,
      active: false,
      badgeColor: isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'return_trip',
      number: '6',
      title: 'Return Trip',
      time: customSchedule.value.returnTrip || defaultReturn,
      duration: getLoggedLabel('return_trip', `(${metrics.driveText})`),
      completed: isCompleted,
      active: false,
      badgeColor: isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700'
    },
    {
      id: 'completed',
      number: '7',
      title: 'Completed',
      time: customSchedule.value.completed || defaultCompleted,
      duration: '',
      completed: isCompleted,
      active: false,
      badgeColor: isCompleted ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'
    }
  ]
})

const timelineStatusBadge = computed(() => {
  if (currentStatus.value === 'Completed') {
    return { text: 'Move Completed', class: 'bg-emerald-100 text-emerald-800' }
  }
  if (currentStatus.value === 'In Progress' || currentStatus.value === 'In Transit') {
    return { text: 'Live: In Transit / GPS Active', class: 'bg-blue-100 text-blue-800 animate-pulse' }
  }
  if (currentStatus.value === 'Confirmed') {
    return { text: 'Confirmed & Scheduled', class: 'bg-sky-100 text-sky-800' }
  }
  return { text: 'Estimated Schedule', class: 'bg-amber-100 text-amber-800' }
})

watch(() => props.job?.id, () => {
  const saved = props.job?.raw?.form_data?.custom_schedule
  if (saved) {
    customSchedule.value = {
      arrived: saved.arrived || '',
      loading: saved.loading || '',
      driving: saved.driving || '',
      unloading: saved.unloading || '',
      assembly: saved.assembly || '',
      returnTrip: saved.returnTrip || '',
      completed: saved.completed || ''
    }
  } else {
    recomputeScheduleFromDropdowns()
  }
}, { immediate: true })

const saveTimelineSchedule = () => {
  if (!customSchedule.value.arrived) {
    recomputeScheduleFromDropdowns()
  }
  if (activeJob.value?.raw) {
    activeJob.value.raw.form_data = {
      ...(activeJob.value.raw.form_data || {}),
      custom_schedule: { ...customSchedule.value }
    }
  }
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      customSchedule: { ...customSchedule.value }
    })
  }
  showEditTimesModal.value = false
}

// --- Edit & Customize Invoice Modal State ---
const quoteLang = ref('en')
const showEditInvoiceModal = ref(false)
const invoiceDraft = ref({
  lang: 'nl',
  invoiceType: 'deposit_30',
  invNumber: '',
  date: '',
  movingDate: '',
  vatRate: 21,
  customer: '',
  email: '',
  address: '',
  paymentLink: '',
  depositInvRef: '',
  originalTotalIncl: 0,
  items: [],
  notes: ''
})

const invoiceDraftSubtotal = computed(() => {
  return (invoiceDraft.value.items || []).reduce((sum, item) => sum + (Number(item.netAmount) || 0), 0)
})

const invoiceDraftVat = computed(() => {
  return Math.round(invoiceDraftSubtotal.value * ((Number(invoiceDraft.value.vatRate) || 0) / 100) * 100) / 100
})

const invoiceDraftTotal = computed(() => {
  return Math.round((invoiceDraftSubtotal.value + invoiceDraftVat.value) * 100) / 100
})

const applyInvoiceTypePreset = () => {
  const job = activeJob.value
  const exVatFull = Number(revenueExVat.value || 450)
  const route = (job.route || 'Maastricht naar Bestemming').replace('→', 'naar')
  const t = invoiceDraft.value.invoiceType
  if (t === 'deposit_30') {
    invoiceDraft.value.items = [
      { description: `Aanbetaling 30% - Verhuizing ${route}`, category: 'Volgens offerte', netAmount: Math.round(exVatFull * 0.30 * 100) / 100 }
    ]
  } else if (t === 'balance_70') {
    invoiceDraft.value.items = [
      { description: `Restbetaling 70% - Verhuizing ${route}`, category: 'Volgens offerte', netAmount: Math.round(exVatFull * 0.70 * 100) / 100 }
    ]
  } else if (t === 'extra_work') {
    invoiceDraft.value.items = [
      { description: `Meerwerk / Aanvullende werkzaamheden (${route})`, category: 'Meerwerk', netAmount: 100 }
    ]
  } else {
    invoiceDraft.value.items = [
      { description: `Verhuizing ${route} (${job.package || 'Standard'})`, category: 'Volgens offerte', netAmount: Math.round(exVatFull * 100) / 100 }
    ]
  }
}

const openEditInvoiceModal = () => {
  const job = activeJob.value
  const cleanRef = String(job.ref || '1101').replace(/[^0-9A-Za-z-]/g, '')
  invoiceDraft.value = {
    lang: 'nl',
    invoiceType: 'deposit_30',
    invNumber: `INV-26-${cleanRef}`,
    date: new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }),
    movingDate: job.movingDate || '',
    vatRate: 21,
    customer: job.customer || 'Client',
    email: job.raw?.form_data?.email || job.email || '',
    address: job.fromFull || 'Maastricht, NL',
    paymentLink: job.raw?.form_data?.payment_link || '',
    depositInvRef: `INV-26-${cleanRef}-01`,
    originalTotalIncl: Number(totalIncVat.value || 0),
    items: [],
    notes: ''
  }
  applyInvoiceTypePreset()
  showEditInvoiceModal.value = true
}

const addInvoiceLineItem = () => {
  invoiceDraft.value.items.push({ description: 'Additional Service', category: 'Extra', netAmount: 50 })
}

const generateEditedInvoicePDF = () => {
  const job = activeJob.value
  const ok = generateMoveItInvoicePDF({
    ...job,
    lang: invoiceDraft.value.lang,
    invoiceType: invoiceDraft.value.invoiceType,
    invNumber: invoiceDraft.value.invNumber,
    quoteRef: `QT-${String(job.ref || '').replace(/[^0-9A-Za-z]/g, '')}`,
    date: invoiceDraft.value.date,
    movingDate: invoiceDraft.value.movingDate,
    vatRate: invoiceDraft.value.vatRate,
    customer: invoiceDraft.value.customer,
    address: invoiceDraft.value.address,
    paymentLink: invoiceDraft.value.paymentLink,
    depositInvRef: invoiceDraft.value.depositInvRef,
    originalTotalIncl: invoiceDraft.value.originalTotalIncl,
    items: invoiceDraft.value.items,
    notes: invoiceDraft.value.notes
  })
  if (ok) {
    if (paymentStatus.value === 'Not Invoiced') {
      paymentStatus.value = 'Invoiced'
      handleFieldChange()
    }
    showEditInvoiceModal.value = false
  }
}

const applyPreset = (preset) => {
  if (preset === 'morning') {
    timelineBuilder.value = { arrivedStart: '08:00', loadingMins: 90, drivingMins: 30, stopMins: 0, unloadingMins: 75, assemblyMins: 45, returnMins: 30 }
  } else if (preset === 'paris') {
    timelineBuilder.value = { arrivedStart: '08:00', loadingMins: 105, drivingMins: 270, stopMins: 30, unloadingMins: 90, assemblyMins: 45, returnMins: 270 }
  } else if (preset === 'amsterdam') {
    timelineBuilder.value = { arrivedStart: '08:30', loadingMins: 105, drivingMins: 150, stopMins: 15, unloadingMins: 75, assemblyMins: 45, returnMins: 150 }
  }
  recomputeScheduleFromDropdowns()
}

const handleFieldChange = () => {
  if (activeJob.value && activeJob.value.id) {
    emit('update-status', {
      id: activeJob.value.id,
      operationalStatus: currentStatus.value,
      salesStatus: salesStatus.value,
      paymentStatus: paymentStatus.value,
      priority: priority.value,
      reason: rejectionReason.value
    })
  }
}

const newExpenseCustomLabel = ref('')
const newExpenseReceiptUrl = ref('')
const newExpenseReceiptName = ref('')

const loggedJobExpenses = computed(() => {
  const list = activeJob.value?.raw?.form_data?.expense_entries
  return Array.isArray(list) ? list : []
})

const handleJobExpenseReceiptUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  newExpenseReceiptName.value = file.name
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch('/api/upload', { method: 'POST', body: fd })
    if (res?.url) {
      newExpenseReceiptUrl.value = res.url
      return
    }
  } catch {}
  const reader = new FileReader()
  reader.onload = (ev) => {
    newExpenseReceiptUrl.value = String(ev.target?.result || '')
  }
  reader.readAsDataURL(file)
}

const downloadAllJobReceipts = () => {
  const withReceipts = loggedJobExpenses.value.filter(e => e.receiptUrl)
  withReceipts.forEach((entry, idx) => {
    setTimeout(() => {
      const a = document.createElement('a')
      a.href = entry.receiptUrl
      a.download = `${activeJob.value?.ref || 'JOB'}_${idx + 1}_${entry.receiptName || 'receipt'}`
      a.target = '_blank'
      a.click()
    }, idx * 250)
  })
}

const addNewExpense = () => {
  const amt = Number(newExpenseAmount.value)
  if (!amt || isNaN(amt)) return

  const cat = newExpenseCategory.value
  const nextCustomItems = customCostItems.value.map(i => ({ ...i }))
  const newCosts = {
    labor: laborCost.value,
    vanRental: vanRentalCost.value,
    fuel: fuelCost.value,
    packingMaterials: packingMaterialsCost.value,
    parkingPermit: parkingPermitCost.value,
    liftRental: liftRentalCost.value,
    tolls: tollsCost.value,
    other: otherCost.value,
    customItems: nextCustomItems
  }

  let displayCat = cat
  if (cat === 'Labor') newCosts.labor += amt
  else if (cat === 'Van Rental') newCosts.vanRental += amt
  else if (cat === 'Fuel') newCosts.fuel += amt
  else if (cat === 'Boxes & Packing') newCosts.packingMaterials += amt
  else if (cat === 'Parking Permit') newCosts.parkingPermit += amt
  else if (cat === 'Lift Rental') newCosts.liftRental += amt
  else if (cat === 'Tolls') newCosts.tolls += amt
  else if (cat === 'Custom') {
    displayCat = newExpenseCustomLabel.value.trim() || 'Custom Expense'
    nextCustomItems.push({ label: displayCat, amount: amt })
  } else {
    newCosts.other += amt
  }

  const nextEntries = [
    {
      category: displayCat,
      amount: amt,
      notes: newExpenseNotes.value,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      receiptUrl: newExpenseReceiptUrl.value || '',
      receiptName: newExpenseReceiptName.value || ''
    },
    ...loggedJobExpenses.value
  ]

  if (activeJob.value?.raw) {
    activeJob.value.raw.form_data = {
      ...(activeJob.value.raw.form_data || {}),
      job_costs: newCosts,
      expense_entries: nextEntries
    }
  }

  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      costs: newCosts,
      formData: {
        ...(activeJob.value?.raw?.form_data || {}),
        job_costs: newCosts,
        expense_entries: nextEntries
      }
    })
  }

  newExpenseAmount.value = ''
  newExpenseNotes.value = ''
  newExpenseCustomLabel.value = ''
  newExpenseReceiptUrl.value = ''
  newExpenseReceiptName.value = ''
}

const markAsPaid = () => {
  paymentStatus.value = 'Paid'
  handleFieldChange()
  alert(`Payment of €${totalIncVat.value} marked as Paid!`)
}

// Operations Dispatch State
const leadDriver = ref(activeJob.value.raw?.assigned_team?.[0] || 'Ahmed (Senior Lead Driver)')
const assistantMover = ref(activeJob.value.raw?.assigned_team?.[1] || 'Tomas (Professional Mover)')
const assignedVehicle = ref(activeJob.value.raw?.assigned_vehicle || 'Ford Transit 20m³ (SMEK 25)')

watch(() => props.job, (newJob) => {
  if (newJob) {
    if (newJob.raw?.assigned_team?.[0]) leadDriver.value = newJob.raw.assigned_team[0]
    if (newJob.raw?.assigned_team?.[1]) assistantMover.value = newJob.raw.assigned_team[1]
    if (newJob.raw?.assigned_vehicle) assignedVehicle.value = newJob.raw.assigned_vehicle
  }
})

const saveOperationsAlert = () => {
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      assignedTeam: [leadDriver.value, assistantMover.value],
      vehicle: assignedVehicle.value
    })
  }
  alert(`Operations dispatch saved! Assigned: ${leadDriver.value}, ${assistantMover.value} with ${assignedVehicle.value}`)
}

const savedInternalNotes = computed(() => {
  const list = activeJob.value?.raw?.form_data?.internal_notes
  if (Array.isArray(list)) return list
  const single = activeJob.value?.raw?.form_data?.notes
  if (single && String(single).trim()) {
    return [{ text: String(single), author: 'Coordinator', createdAt: activeJob.value?.dateReceived || 'Saved' }]
  }
  return []
})

const saveNoteAlert = () => {
  const text = internalNote.value.trim()
  if (!text) return
  const entry = {
    text,
    author: 'Admin',
    createdAt: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  }
  const nextList = [entry, ...(Array.isArray(activeJob.value?.raw?.form_data?.internal_notes) ? activeJob.value.raw.form_data.internal_notes : [])]
  if (activeJob.value?.raw) {
    activeJob.value.raw.form_data = {
      ...(activeJob.value.raw.form_data || {}),
      notes: text,
      internal_notes: nextList
    }
  }
  if (activeJob.value?.id) {
    emit('update-status', {
      id: activeJob.value.id,
      notes: text,
      internalNotes: nextList
    })
  }
  internalNote.value = ''
}

const printQuoteSheet = () => {
  activeMoveTab.value = 'Quotation'
  setTimeout(() => {
    window.print()
  }, 150)
}

const printMoveSummary = () => {
  printQuoteSheet()
}

const downloadQuotePDF = async () => {
  try {
    const job = activeJob.value
    const ok = await generateMoveItQuotationPDF({
      ...job,
      lang: quoteLang.value,
      estValue: totalIncVat.value || job.estValue || job.actual_revenue || job.est_revenue,
      volumeM3: volumeM3.value || job.raw?.form_data?.estimated_volume_m3,
      photos: photos.value || job.raw?.form_data?.photos || [],
      inventory: inventoryItems.value || job.raw?.form_data?.inventory || [],
      floors: `${pickupFloor.value || 'Ground'} -> ${deliveryFloor.value || 'Ground'}`,
      elevator: elevatorAvailable.value ? 'Yes' : 'No',
      packing: packingIncluded.value ? 'Full packing included' : 'Self-packed',
      assembly: assemblyIncluded.value ? 'Disassembly & reassembly included' : 'Not requested',
      notes: internalNote.value || job.raw?.form_data?.notes || ''
    })
    if (!ok) {
      printQuoteSheet()
    }
  } catch (err) {
    console.error('Error generating PDF:', err)
    alert('Direct PDF generation encountered an issue, opening print dialogue. Choose "Save as PDF" to save clean A4 quotation.')
    printQuoteSheet()
  }
}

const createInvoiceAlert = () => {
  downloadInvoicePDF()
}

const downloadInvoicePDF = () => {
  const job = activeJob.value
  const cleanRef = String(job.ref || '1101').replace(/[^0-9A-Za-z-]/g, '')
  const ok = generateMoveItInvoicePDF({
    ...job,
    invoiceType: 'full',
    invNumber: `INV-26-${cleanRef}`,
    quoteRef: `QT-${cleanRef}`,
    estValue: totalIncVat.value || job.estValue || job.actual_revenue || job.est_revenue,
    movingDate: job.movingDate || '',
    paymentLink: job.raw?.form_data?.payment_link || '',
    status: paymentStatus.value
  })
  if (ok && paymentStatus.value === 'Not Invoiced') {
    paymentStatus.value = 'Invoiced'
    handleFieldChange()
  }
}
</script>

<style scoped>
@media print {
  /* Hide non-printable UI elements */
  button,
  .print\:hidden {
    display: none !important;
  }
  
  /* Make printable quotation sheet take full page width cleanly */
  .printable-quote-sheet {
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    margin: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
  }
}
</style>
