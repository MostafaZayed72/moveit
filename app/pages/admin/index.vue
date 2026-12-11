<template>
  <!-- Login Gate when not authenticated -->
  <div v-if="!currentUser" class="admin-inter font-inter min-h-screen bg-[#0F141F] flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-200 space-y-6">
      <div class="text-center space-y-2">
        <img src="/images/logo.svg" alt="MoveIt Logo" class="h-10 mx-auto object-contain bg-[#0F141F] px-4 py-2 rounded-2xl" />
        <h1 class="text-xl font-black text-slate-900 pt-2">MoveIt Maastricht CRM</h1>
        <p class="text-xs text-slate-500">Sign in with your Admin or Staff account</p>
      </div>

      <form @submit.prevent="submitLogin" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Email Address</label>
          <input v-model="loginForm.email" type="email" required placeholder="info@moveitmaastricht.nl" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:border-red-500" />
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Password</label>
          <input v-model="loginForm.password" type="password" required placeholder="••••••••" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:border-red-500" />
        </div>
        <div v-if="loginError" class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold text-center">
          {{ loginError }}
        </div>
        <button type="submit" :disabled="isLoggingIn" class="w-full py-3 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-red-600/30 transition-all cursor-pointer">
          {{ isLoggingIn ? 'Signing in...' : 'Sign In to Dashboard' }}
        </button>
      </form>
    </div>
  </div>

  <div v-else class="admin-inter font-inter min-h-screen bg-[#F8FAFC] text-slate-900 flex antialiased selection:bg-red-500 selection:text-white print:block print:bg-white print:min-h-0 print:h-auto print:overflow-visible">
    <!-- 1. Left Sidebar Navigation (Dark Slate & Vibrant Red) -->
    <AdminSidebar 
      :active-view="currentView"
      :leads-count="leadsOrders.length"
      :jobs-count="movingJobsOrders.length"
      :is-open="isSidebarOpen"
      :is-collapsed="isSidebarCollapsed"
      :permissions="currentUser?.permissions || {}"
      @close="isSidebarOpen = false"
      @toggle-collapse="isSidebarCollapsed = !isSidebarCollapsed"
      @select-view="handleViewSelect"
      @quick-action="handleQuickAction"
    />

    <!-- 2. Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden max-h-screen print:overflow-visible print:max-h-none print:w-full">
      <!-- Top Sticky Header (Visible across all CRM views) -->
      <AdminHeader 
        class="print:hidden"
        :title="viewMeta.title"
        :subtitle="viewMeta.subtitle"
        :action-button-text="viewMeta.actionText"
        :orders="formattedOrders"
        :is-sidebar-collapsed="isSidebarCollapsed"
        :can-edit-current="canEditCurrent"
        :current-user="currentUser"
        @primary-action="handlePrimaryAction"
        @toggle-sidebar="isSidebarOpen = !isSidebarOpen"
        @toggle-collapse="isSidebarCollapsed = !isSidebarCollapsed"
        @select-result="openMoveDetail"
        @logout="handleLogout"
      />

      <!-- Content Views Body -->
      <main class="flex-1 p-3 sm:p-4 max-w-[1750px] w-full mx-auto print:p-0 print:m-0 print:max-w-none">
        <!-- View-Only Banner -->
        <div
          v-if="!canEditCurrent"
          class="mb-3 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between gap-2 print:hidden"
        >
          <span>👁️ View-Only Access — You can browse this section, but editing and deleting are restricted for your account ({{ currentUser?.role }}).</span>
        </div>

        <div :key="currentView" :class="!canEditCurrent ? 'admin-view-readonly' : ''">
          <!-- Screen 1: Overview Dashboard (1 Dashboard.png) -->
          <OverviewView 
            v-if="currentView === 'overview'" 
            :orders="formattedOrders"
            :leads="leadsOrders"
            :moving-jobs="movingJobsOrders"
            :total-revenue="totalRevenue"
            :job-contribution="jobContribution"
            :active-leads-count="activeLeadsCount"
            :pending-quotes-count="pendingQuotesCount"
            :confirmed-jobs-count="confirmedJobsCount"
            :status-counts="statusCounts"
            :upcoming-jobs="upcomingJobs"
            :high-value-leads="highValueLeads"
            :total-orders-count="formattedOrders.length"
            @select-job="openMoveDetail"
            @view-all-jobs="navigateWithFilter('jobs', 'active')"
            @view-all-leads="navigateWithFilter('leads', 'all')"
            @navigate="navigateWithFilter"
          />

          <!-- Screen 2: Leads & Quotations Split View (2 Leads & Quotations.png) -->
          <LeadsView 
            v-else-if="currentView === 'leads'" 
            :orders="formattedOrders"
            :initial-tab="leadsInitialTab"
            @select-lead="openMoveDetail"
            @delete-order="handleDeleteOrder"
            @add-lead="showNewModal = true"
          />

          <!-- Screen 3: Moving Jobs Split View (3 Moving Jobs.png) -->
          <MovingJobsView 
            v-else-if="currentView === 'jobs'" 
            :jobs="formattedOrders"
            :initial-tab="jobsInitialTab"
            @select-job="openMoveDetail"
            @update-status="handleUpdateStatus"
            @delete-order="handleDeleteOrder"
            @add-job="showNewModal = true"
          />

          <!-- Screen 4: Moving Calendar (4 Moving Calendar.png) -->
          <CalendarView 
            v-else-if="currentView === 'calendar'" 
            :orders="formattedOrders"
            @select-job="openMoveDetail"
            @update-status="handleUpdateStatus"
            @add-job="showNewModal = true"
          />

          <!-- Screen 5: Customers Split View (5 Customers.png) -->
          <CustomersView 
            v-else-if="currentView === 'customers'" 
            :customers="realCustomers"
            @add-customer="showNewModal = true"
          />

          <!-- Screen 6: Inventory Split View (6 Inventory.png) -->
          <InventoryView 
            v-else-if="currentView === 'inventory'" 
          />

          <!-- Screen 7: Vehicles Split View (7 Vehicles.png) -->
          <VehiclesView 
            v-else-if="currentView === 'vehicles'" 
          />

          <!-- Screen 8: Team & Crew Split View (8 Team & Crew.png) -->
          <TeamView 
            v-else-if="currentView === 'team'" 
            :orders="formattedOrders"
          />

          <!-- Screen 9: Finances (9 Finances.png) -->
          <FinancialsView 
            v-else-if="currentView === 'financials'" 
            :orders="formattedOrders"
            :total-revenue="totalRevenue"
            :total-expenses="totalExpenses"
            :net-profit="netProfit"
            :profit-margin="profitMargin"
            :quick-action="pendingQuickAction"
            @clear-quick-action="pendingQuickAction = ''"
            @select-job="openMoveDetail"
          />

          <!-- Screen 10: Reports, Analytics & KPIs (10 Reports, Analytics & KPIs.png) -->
          <AnalyticsView 
            v-else-if="currentView === 'reports' || currentView === 'analytics'" 
            :orders="formattedOrders"
            :customers="realCustomers"
            :total-revenue="totalRevenue"
          />

          <!-- Screen 10b/c: Blog & Moving Services CMS -->
          <ContentView
            v-else-if="currentView === 'blog' || currentView === 'services'"
            ref="contentViewRef"
            :initial-tab="currentView"
          />

          <!-- Screen 11: Automation (11 Automation.png) -->
          <AutomationView 
            v-else-if="currentView === 'automation'" 
            :orders="formattedOrders"
            :automation-logs="automationLogs"
            @trigger-automation="triggerAutomation"
            @select-job="openMoveDetail"
          />

          <!-- Screen 12: Settings (12 Settings.png) -->
          <SettingsView 
            v-else-if="currentView === 'settings'" 
            ref="settingsViewRef"
            @add-member="showNewModal = true"
          />

          <!-- Full Move Detail & Official Quotation A4 Print Workspace -->
          <MoveDetailView 
            v-else-if="currentView === 'move_detail'" 
            :job="selectedJob || formattedOrders[0]"
            @back="currentView = previousView || 'jobs'"
            @update-status="handleUpdateStatus"
            @delete-order="handleDeleteOrder"
            @trigger-automation="triggerAutomation"
          />
        </div>
      </main>
    </div>

    <!-- Centered Circular Logo Loading Indicator -->
    <div
      v-if="isLoading"
      class="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-xs print:hidden"
    >
      <div class="relative w-28 h-28 flex items-center justify-center">
        <!-- Outer Static Track -->
        <div class="absolute inset-0 rounded-full border-4 border-white/20"></div>
        <!-- Spinning Red Ring -->
        <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-[#DC2626] border-r-[#DC2626] animate-spin"></div>
        <!-- Inner Dark Circle with MoveIt Logo -->
        <div class="w-22 h-22 rounded-full bg-[#0F141F] shadow-2xl border border-slate-800 flex items-center justify-center p-3">
          <img src="/images/logo.svg" alt="MoveIt Loading" class="w-16 h-auto object-contain animate-pulse" />
        </div>
      </div>
      <span class="mt-3 px-3.5 py-1 rounded-full bg-[#0F141F]/90 text-white text-[11px] font-bold tracking-wider uppercase shadow-lg">
        Syncing Live Data...
      </span>
    </div>

    <!-- Modal for + New Lead / Job (Connected to Supabase createOrder) -->
    <div v-if="showNewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900 font-sans">Create New Entry in Supabase</h3>
            <p class="text-xs text-slate-500">Live order will be saved directly into the database.</p>
          </div>
          <button @click="showNewModal = false" class="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer">
            ✕
          </button>
        </div>

        <form @submit.prevent="saveNewEntry" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Customer Full Name</label>
            <input v-model="newForm.customer" type="text" placeholder="e.g. Mark van Dijk" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Phone Number</label>
              <input v-model="newForm.phone" type="text" placeholder="+31 6 ..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Email</label>
              <input v-model="newForm.email" type="email" placeholder="customer@mail.nl" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Pickup Address</label>
              <input v-model="newForm.pickup" type="text" placeholder="Maastricht" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Delivery Address</label>
              <input v-model="newForm.delivery" type="text" placeholder="Amsterdam" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Moving Date</label>
              <input v-model="newForm.date" type="date" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Est. Value (€)</label>
              <input v-model="newForm.value" type="number" placeholder="1250" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900" />
            </div>
          </div>

          <div class="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button type="button" @click="showNewModal = false" class="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" :disabled="isSubmitting" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-red-600/30 transition-all">
              <span v-if="isSubmitting">Saving...</span>
              <span v-else>Save to Database</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: false })

import { ref, computed, onMounted, onServerPrefetch } from 'vue'
import { useAdminData } from '~/composables/useAdminData'

import AdminSidebar from '~/components/admin/AdminSidebar.vue'
import AdminHeader from '~/components/admin/AdminHeader.vue'
import OverviewView from '~/components/admin/views/OverviewView.vue'
import LeadsView from '~/components/admin/views/LeadsView.vue'
import MoveDetailView from '~/components/admin/views/MoveDetailView.vue'
import MovingJobsView from '~/components/admin/views/MovingJobsView.vue'
import CalendarView from '~/components/admin/views/CalendarView.vue'
import CustomersView from '~/components/admin/views/CustomersView.vue'
import InventoryView from '~/components/admin/views/InventoryView.vue'
import VehiclesView from '~/components/admin/views/VehiclesView.vue'
import TeamView from '~/components/admin/views/TeamView.vue'
import FinancialsView from '~/components/admin/views/FinancialsView.vue'
import AnalyticsView from '~/components/admin/views/AnalyticsView.vue'
import AutomationView from '~/components/admin/views/AutomationView.vue'
import ContentView from '~/components/admin/views/ContentView.vue'
import SettingsView from '~/components/admin/views/SettingsView.vue'
import { ADMIN_MODULES } from '~/utils/adminPermissions'

// --- Auth & Granular Permissions Session ---
const AUTH_STORAGE_KEY = 'moveit_admin_user_v1'
const currentUser = ref(null)
const loginForm = ref({ email: '', password: '' })
const loginError = ref('')
const isLoggingIn = ref(false)

if (import.meta.client) {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY)
    if (saved) currentUser.value = JSON.parse(saved)
  } catch {
    currentUser.value = null
  }
}

const getFirstAllowedView = (perms) => {
  if (!perms || Object.keys(perms).length === 0) return 'overview'
  const first = ADMIN_MODULES.find(m => (perms[m.id] || 'none') !== 'none')
  return first ? first.id : 'overview'
}

const submitLogin = async () => {
  loginError.value = ''
  isLoggingIn.value = true
  try {
    const res = await $fetch('/api/admin/auth', {
      method: 'POST',
      body: { email: loginForm.value.email, password: loginForm.value.password }
    })
    if (res?.success && res?.user) {
      currentUser.value = res.user
      if (import.meta.client) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(res.user))
      }
      currentView.value = getFirstAllowedView(res.user.permissions)
      loginForm.value = { email: '', password: '' }
    }
  } catch (err) {
    loginError.value = err?.data?.statusMessage || err?.statusMessage || 'Invalid email or password'
  } finally {
    isLoggingIn.value = false
  }
}

const handleLogout = () => {
  currentUser.value = null
  if (import.meta.client) {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }
}

const canViewView = (viewId) => {
  const perms = currentUser.value?.permissions
  if (!perms || Object.keys(perms).length === 0) return true
  if (viewId === 'move_detail') {
    return (perms.jobs || 'none') !== 'none' || (perms.leads || 'none') !== 'none'
  }
  const key = viewId === 'analytics' ? 'reports' : viewId
  return (perms[key] || 'none') !== 'none'
}

const canEditView = (viewId) => {
  const perms = currentUser.value?.permissions
  if (!perms || Object.keys(perms).length === 0) return true
  if (viewId === 'move_detail') {
    return perms.jobs === 'edit' || perms.leads === 'edit'
  }
  const key = viewId === 'analytics' ? 'reports' : viewId
  return perms[key] === 'edit'
}

const {
  formattedOrders,
  leadsOrders,
  movingJobsOrders,
  isLoading,
  fetchOrders,
  updateThreeTrackStatus,
  deleteOrder,
  createOrder,
  totalRevenue,
  jobContribution,
  activeLeadsCount,
  pendingQuotesCount,
  confirmedJobsCount,
  statusCounts,
  upcomingJobs,
  highValueLeads,
  realCustomers,
  totalExpenses,
  netProfit,
  profitMargin,
  automationLogs,
  triggerAutomation,
  fetchAutomationLogs
} = useAdminData()

// Await orders on SSR so the initial HTML already has real numbers (zero flash of 0s)
onServerPrefetch(async () => {
  await fetchOrders()
})

if (import.meta.client && formattedOrders.value.length === 0) {
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
  fetchAutomationLogs()
})

const currentView = ref('overview')
const previousView = ref('overview')
const jobsInitialTab = ref('all')
const leadsInitialTab = ref('all')

const navigateWithFilter = (view, tab = 'all') => {
  if (view === 'jobs') jobsInitialTab.value = tab || 'all'
  if (view === 'leads') leadsInitialTab.value = tab || 'all'
  currentView.value = view
}
const selectedJobId = ref(null)
const selectedJobFallback = ref(null)
const selectedJob = computed(() => {
  if (selectedJobId.value) {
    const live = formattedOrders.value.find(o => o.id === selectedJobId.value)
    if (live) return live
  }
  return selectedJobFallback.value
})
const showNewModal = ref(false)
const isSubmitting = ref(false)
const isSidebarOpen = ref(false)
const isSidebarCollapsed = ref(false)

const newForm = ref({
  customer: '',
  phone: '',
  email: '',
  pickup: '',
  delivery: '',
  date: '',
  value: ''
})

const handleViewSelect = (viewId) => {
  if (!canViewView(viewId)) return
  previousView.value = currentView.value
  currentView.value = viewId
}

const canEditCurrent = computed(() => canEditView(currentView.value))

const openMoveDetail = (job) => {
  const targetId = job?.id || job?.raw?.id || null
  selectedJobId.value = targetId
  selectedJobFallback.value = (targetId && formattedOrders.value.find(o => o.id === targetId)) || job
  previousView.value = currentView.value
  currentView.value = 'move_detail'
}

const settingsViewRef = ref(null)
const contentViewRef = ref(null)
const pendingQuickAction = ref('')

const handleQuickAction = ({ view, action }) => {
  previousView.value = currentView.value
  currentView.value = view
  if (action === 'add-expense' || action === 'create-invoice') {
    pendingQuickAction.value = action
  } else {
    showNewModal.value = true
  }
}

const handlePrimaryAction = () => {
  if (!canEditCurrent.value) return
  if (currentView.value === 'settings') {
    if (settingsViewRef.value && typeof settingsViewRef.value.saveAllSettings === 'function') {
      settingsViewRef.value.saveAllSettings()
    }
  } else if (currentView.value === 'blog' || currentView.value === 'services') {
    if (contentViewRef.value && typeof contentViewRef.value.openAddCurrent === 'function') {
      contentViewRef.value.openAddCurrent()
    }
  } else if (currentView.value === 'financials') {
    pendingQuickAction.value = 'add-expense'
  } else {
    showNewModal.value = true
  }
}

const handleUpdateStatus = async (payload) => {
  if (!canEditCurrent.value || !payload || !payload.id) return
  await updateThreeTrackStatus(payload.id, payload)
}

const handleDeleteOrder = async (orderOrId) => {
  if (!canEditCurrent.value) return
  const id = typeof orderOrId === 'string' ? orderOrId : (orderOrId?.id || orderOrId?.raw?.id)
  if (!id) return
  if (typeof window !== 'undefined' && !window.confirm('Are you sure you want to permanently delete this order/lead from the database? This cannot be undone.')) {
    return
  }
  const res = await deleteOrder(id)
  if (res.success) {
    if (selectedJobId.value === id) {
      selectedJobId.value = null
      selectedJobFallback.value = null
      currentView.value = previousView.value || 'leads'
    }
  } else {
    alert('Failed to delete order from database.')
  }
}

const saveNewEntry = async () => {
  isSubmitting.value = true
  const res = await createOrder({ ...newForm.value })
  isSubmitting.value = false
  if (res.success) {
    showNewModal.value = false
    newForm.value = { customer: '', phone: '', email: '', pickup: '', delivery: '', date: '', value: '' }
    alert('Live entry saved successfully into Supabase!')
  } else {
    alert('Failed to save to database. Check console for details.')
  }
}

const viewMeta = computed(() => {
  switch (currentView.value) {
    case 'overview':
      return { title: 'Dashboard', subtitle: '', actionText: 'New' }
    case 'leads':
      return { title: 'Leads & Quotations', subtitle: '', actionText: 'New Lead' }
    case 'jobs':
      return { title: 'Moving Jobs', subtitle: '', actionText: 'New Job' }
    case 'calendar':
      return { title: 'Moving Calendar', subtitle: '', actionText: 'New Job' }
    case 'customers':
      return { title: 'Customers', subtitle: '', actionText: 'New Customer' }
    case 'inventory':
      return { title: 'Inventory', subtitle: '', actionText: 'New Item' }
    case 'vehicles':
      return { title: 'Vehicles', subtitle: '', actionText: 'Add Vehicle' }
    case 'team':
      return { title: 'Team & Crew', subtitle: '', actionText: 'Add Team Member' }
    case 'financials':
      return { title: 'Finances', subtitle: '', actionText: 'Add Expense' }
    case 'reports':
    case 'analytics':
      return { title: 'Reports', subtitle: '', actionText: 'Generate Report' }
    case 'automation':
      return { title: 'Automation', subtitle: '', actionText: 'New Automation' }
    case 'blog':
      return { title: 'Blog & Articles', subtitle: '', actionText: 'New Article' }
    case 'services':
      return { title: 'Moving Services', subtitle: '', actionText: 'New Service' }
    case 'settings':
      return { title: 'Settings', subtitle: '', actionText: 'Save Settings' }
    default:
      return { title: 'MoveIt Dashboard', subtitle: '', actionText: 'New' }
  }
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.admin-view-readonly input,
.admin-view-readonly textarea,
.admin-view-readonly select {
  pointer-events: none;
  opacity: 0.78;
}
</style>
