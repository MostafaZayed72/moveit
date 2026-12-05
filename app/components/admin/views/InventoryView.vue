<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
    <!-- LEFT MAIN AREA: Inventory Header, 5 KPIs, Filters & Table (8 or 12 Cols) -->
    <div :class="[isDrawerOpen && selectedItem ? 'lg:col-span-8' : 'lg:col-span-12', 'space-y-4 min-w-0 transition-all duration-300']">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-black text-slate-900 tracking-tight font-sans">Inventory</h1>
          <p class="text-xs text-slate-500 font-medium mt-0.5">
            Manage all moving boxes, equipment and supplies.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button 
            @click="openAddModal"
            class="flex items-center gap-1.5 px-3.5 py-2 bg-[#DC2626] hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-2xs cursor-pointer"
          >
            <span>+ Add Item</span>
          </button>
          <button 
            @click="exportInventoryCsv"
            class="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs cursor-pointer"
          >
            <span>📥</span>
            <span>Export</span>
          </button>
          <button 
            @click="isDrawerOpen = !isDrawerOpen"
            :class="[
              'flex items-center gap-1.5 px-3.5 py-2 border text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer',
              isDrawerOpen ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200' : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
            ]"
            :title="isDrawerOpen ? 'Collapse side panel' : 'Expand side panel'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
            </svg>
            <span>{{ isDrawerOpen ? 'Hide Panel' : 'Show Panel' }}</span>
          </button>
        </div>
      </div>

      <!-- 5 KPI Cards Row -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div 
          @click="stockStatusFilter = 'all'"
          :class="[
            'bg-white p-3.5 rounded-2xl border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:shadow-md',
            stockStatusFilter === 'all' ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200/80'
          ]"
        >
          <div class="space-y-1">
            <p class="text-[11px] font-semibold text-slate-500">Total Items</p>
            <p class="text-2xl font-extrabold text-slate-900 font-sans leading-none">{{ inventoryItems.length }}</p>
            <p class="text-[10px] font-bold text-emerald-600">{{ totalUnitsCount }} <span class="text-slate-400 font-normal">total units</span></p>
          </div>
          <span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">📦</span>
        </div>

        <div 
          @click="stockStatusFilter = 'In Stock'"
          :class="[
            'bg-white p-3.5 rounded-2xl border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:shadow-md',
            stockStatusFilter === 'In Stock' ? 'border-blue-400 ring-1 ring-blue-200' : 'border-slate-200/80'
          ]"
        >
          <div class="space-y-1">
            <p class="text-[11px] font-semibold text-slate-500">Items in Stock</p>
            <p class="text-2xl font-extrabold text-slate-900 font-sans leading-none">{{ inStockCount }}</p>
            <p class="text-[10px] font-bold text-emerald-600">↗ +8% <span class="text-slate-400 font-normal">vs. last month</span></p>
          </div>
          <span class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">🧊</span>
        </div>

        <div 
          @click="stockStatusFilter = 'Low Stock'"
          :class="[
            'bg-white p-3.5 rounded-2xl border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:shadow-md',
            stockStatusFilter === 'Low Stock' ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200/80'
          ]"
        >
          <div class="space-y-1">
            <p class="text-[11px] font-semibold text-slate-500">Low Stock Items</p>
            <p class="text-2xl font-extrabold text-slate-900 font-sans leading-none">6</p>
            <p class="text-[10px] font-bold text-amber-600">⚠️ Below minimum</p>
          </div>
          <span class="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center text-sm">⚠️</span>
        </div>

        <div 
          @click="stockStatusFilter = 'Out of Stock'"
          :class="[
            'bg-white p-3.5 rounded-2xl border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:shadow-md',
            stockStatusFilter === 'Out of Stock' ? 'border-rose-400 ring-1 ring-rose-200' : 'border-slate-200/80'
          ]"
        >
          <div class="space-y-1">
            <p class="text-[11px] font-semibold text-slate-500">Out of Stock</p>
            <p class="text-2xl font-extrabold text-slate-900 font-sans leading-none">2</p>
            <p class="text-[10px] font-bold text-rose-600">⊗ Needs reorder</p>
          </div>
          <span class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold">✕</span>
        </div>

        <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div class="space-y-1">
            <p class="text-[11px] font-semibold text-slate-500">Total Value</p>
            <p class="text-2xl font-extrabold text-slate-900 font-sans leading-none">€4,850</p>
            <p class="text-[10px] text-slate-400">Based on purchase cost</p>
          </div>
          <span class="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm">🪙</span>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-2.5">
        <div class="relative flex-1 min-w-[200px]">
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="Search by name, category, or SKU..." 
            class="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-red-500 text-slate-900"
          />
        </div>
        <select v-model="categoryFilter" class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold">
          <option value="all">All Categories</option>
          <option value="Moving Boxes">Moving Boxes</option>
          <option value="Protection">Protection</option>
          <option value="Equipment">Equipment</option>
          <option value="Packing Supplies">Packing Supplies</option>
          <option value="Tools">Tools</option>
        </select>
        <select class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold">
          <option>All Statuses</option>
          <option>In Stock</option>
          <option>Low Stock</option>
        </select>
        <select class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-semibold">
          <option>All Locations</option>
          <option>Warehouse</option>
          <option>Van 1</option>
          <option>Van 2</option>
        </select>
        <button @click="searchQuery = ''; categoryFilter = 'all'" class="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
          Clear
        </button>
      </div>

      <!-- Inventory Table -->
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-50/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/80">
                <th class="py-3 px-3.5 w-8 text-center" @click.stop>
                  <input 
                    type="checkbox" 
                    :checked="isAllSelected"
                    :indeterminate.prop="isSomeSelected"
                    @change="toggleSelectAll"
                    class="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer accent-[#DC2626]" 
                    title="Select All"
                  />
                </th>
                <th class="py-3 px-2 font-bold">IMAGE</th>
                <th class="py-3 px-3 font-bold">NAME</th>
                <th class="py-3 px-2.5 font-bold">SKU</th>
                <th class="py-3 px-2.5 font-bold">CATEGORY</th>
                <th class="py-3 px-2.5 font-bold text-center">CURRENT STOCK</th>
                <th class="py-3 px-2.5 font-bold text-center">MIN. STOCK</th>
                <th class="py-3 px-2 font-bold">UNIT</th>
                <th class="py-3 px-2.5 font-bold">STATUS</th>
                <th class="py-3 px-2.5 font-bold">LOCATION</th>
                <th class="py-3 px-2 text-center font-bold">ACTIONS</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700 font-medium">
              <tr 
                v-for="item in filteredItems" 
                :key="item.sku"
                @click="selectedItem = item; isDrawerOpen = true"
                :class="[
                  'transition-colors cursor-pointer group',
                  selectedItem?.sku === item.sku 
                    ? 'bg-red-50/40 border-l-4 border-l-[#DC2626]' 
                    : (selectedSkus.includes(item.sku) ? 'bg-red-50/20' : 'hover:bg-slate-50/80')
                ]"
              >
                <td class="py-3 px-3.5 text-center" @click.stop>
                  <input 
                    type="checkbox" 
                    :checked="selectedSkus.includes(item.sku)"
                    @change="toggleSelectItem(item.sku)"
                    class="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer accent-[#DC2626]" 
                  />
                </td>
                <td class="py-3 px-2">
                  <div class="w-9 h-9 rounded-lg bg-amber-50/70 border border-slate-200/70 flex items-center justify-center text-lg">
                    {{ item.icon }}
                  </div>
                </td>
                <td class="py-3 px-3">
                  <div class="font-bold text-slate-900 group-hover:text-red-600">{{ item.name }}</div>
                  <div class="text-[10px] text-slate-400">{{ item.subtitle }}</div>
                </td>
                <td class="py-3 px-2.5 text-slate-600 font-mono text-[11px]">{{ item.sku }}</td>
                <td class="py-3 px-2.5">
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold" :class="item.categoryClass">
                    {{ item.category }}
                  </span>
                </td>
                <td class="py-3 px-2.5 font-black text-slate-900 text-center font-sans" @click.stop>
                  <div class="inline-flex items-center gap-1.5">
                    <button @click="adjustStock(item, -1)" class="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">−</button>
                    <span class="min-w-[28px] text-center">{{ item.stock }}</span>
                    <button @click="adjustStock(item, 1)" class="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">+</button>
                  </div>
                </td>
                <td class="py-3 px-2.5 text-slate-500 text-center">{{ item.minStock }}</td>
                <td class="py-3 px-2 text-slate-500">{{ item.unit }}</td>
                <td class="py-3 px-2.5">
                  <span 
                    class="px-2.5 py-0.5 rounded-md text-[10px] font-bold"
                    :class="item.status === 'Low Stock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td class="py-3 px-2.5 text-slate-600">{{ item.location }}</td>
                <td class="py-3 px-2 text-center" @click.stop>
                  <div class="inline-flex items-center gap-1">
                    <button @click="openEditModal(item)" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer" title="Edit Item">✎</button>
                    <button @click="deleteItem(item)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold cursor-pointer" title="Delete Item">🗑</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div>Showing <span class="font-bold text-slate-800">{{ filteredItems.length }}</span> of <span class="font-bold text-slate-800">{{ inventoryItems.length }}</span> items</div>
          <div class="text-[11px] text-emerald-600 font-semibold" v-if="saveNotice">{{ saveNotice }}</div>
        </div>
      </div>
    </div>

    <!-- RIGHT SIDEBAR: Inventory Item Detail Drawer (4 Cols - Exact match to "6 Inventory.png") -->
    <div v-if="isDrawerOpen && selectedItem" class="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sticky top-20 space-y-5 transition-all duration-300">
      <!-- Top Title -->
      <div class="flex items-start justify-between">
        <div>
          <div class="flex items-center gap-2.5">
            <h3 class="text-lg font-black text-slate-900 font-sans">{{ selectedItem.name }}</h3>
            <span 
              class="px-2.5 py-0.5 rounded-md text-[11px] font-bold"
              :class="selectedItem.status === 'Low Stock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'"
            >
              {{ selectedItem.status }}
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-0.5">{{ selectedItem.subtitle }}</p>
        </div>
        <button 
          @click="isDrawerOpen = false" 
          class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Close Panel"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Product Visual Gallery -->
      <div class="grid grid-cols-12 gap-2.5 items-center bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
        <div class="col-span-7 flex items-center justify-center h-32 bg-white rounded-xl border border-slate-200/60 text-6xl shadow-2xs">
          {{ selectedItem.icon }}
        </div>
        <div class="col-span-5 grid grid-cols-2 gap-2">
          <div class="h-14 rounded-lg bg-white border border-slate-200/60 flex items-center justify-center text-xl">{{ selectedItem.icon }}</div>
          <div class="h-14 rounded-lg bg-white border border-slate-200/60 flex items-center justify-center text-xl">📦</div>
          <div class="h-14 rounded-lg bg-white border border-slate-200/60 flex items-center justify-center text-xl">🧱</div>
          <div class="h-14 rounded-lg bg-slate-800 text-white font-bold text-xs flex items-center justify-center">+2</div>
        </div>
      </div>

      <!-- Drawer Sub-tabs -->
      <div class="flex items-center gap-5 border-b border-slate-200/80 text-xs font-bold">
        <button 
          v-for="tab in ['Overview', 'Stock History', 'Usage', 'Notes']" 
          :key="tab"
          @click="activeDrawerTab = tab"
          :class="[
            'pb-2.5 relative cursor-pointer',
            activeDrawerTab === tab ? 'text-[#DC2626]' : 'text-slate-500 hover:text-slate-800'
          ]"
        >
          {{ tab }}
          <div v-if="activeDrawerTab === tab" class="absolute bottom-0 left-0 right-0 h-0.5 bg-[#DC2626]"></div>
        </button>
      </div>

      <!-- Specs Block -->
      <div class="space-y-2.5 text-xs border-b border-slate-100 pb-4">
        <div class="flex items-center justify-between">
          <span class="text-slate-400">SKU</span>
          <div class="flex items-center gap-3">
            <span class="font-bold text-slate-900">{{ selectedItem.sku }}</span>
            <button @click="openEditModal(selectedItem)" class="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">✎ Edit Item</button>
          </div>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Category</span>
          <span class="col-span-8 font-bold text-blue-600">{{ selectedItem.category }}</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Description</span>
          <span class="col-span-8 text-slate-700 leading-relaxed">Strong 60L moving box with handles. Suitable for general household items. Recommended weight limit: 20 kg.</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Dimensions</span>
          <span class="col-span-8 font-semibold text-slate-800">60 x 40 x 32 cm (L x W x H)</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Weight Limit</span>
          <span class="col-span-8 font-bold text-slate-900">20 kg</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Unit</span>
          <span class="col-span-8 font-semibold text-slate-800">{{ selectedItem.unit }}</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Purchase Price</span>
          <span class="col-span-8 font-semibold text-slate-800">€1.20</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Selling Price (opt.)</span>
          <span class="col-span-8 font-semibold text-slate-800">€2.50</span>
        </div>
        <div class="grid grid-cols-12">
          <span class="col-span-4 text-slate-400">Location</span>
          <span class="col-span-8 font-semibold text-slate-800">📍 {{ selectedItem.location }}</span>
        </div>
      </div>

      <!-- Stock Levels -->
      <div class="space-y-3 border-b border-slate-100 pb-4">
        <h4 class="text-xs font-black text-slate-900">Stock Levels</h4>
        <div class="grid grid-cols-3 gap-2">
          <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <p class="text-[10px] text-slate-400">Current Stock</p>
            <p class="text-sm font-black text-slate-900 mt-0.5">{{ selectedItem.stock }} {{ selectedItem.unit }}</p>
          </div>
          <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <p class="text-[10px] text-slate-400">Minimum Stock</p>
            <p class="text-sm font-black text-slate-900 mt-0.5">{{ selectedItem.minStock }} {{ selectedItem.unit }}</p>
          </div>
          <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <p class="text-[10px] text-slate-400">Status</p>
            <span class="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">{{ selectedItem.status }}</span>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-500 rounded-full" style="width: 82%"></div>
          </div>
          <span class="text-[11px] font-bold text-slate-600">{{ selectedItem.stock }} / {{ selectedItem.minStock }}</span>
        </div>
      </div>

      <!-- Recent Movements -->
      <div class="space-y-2.5 text-xs">
        <div class="flex items-center justify-between">
          <h4 class="font-black text-slate-900">Recent Movements</h4>
          <button class="text-[11px] font-bold text-blue-600 hover:underline">View all</button>
        </div>
        <div class="space-y-2 text-[11px]">
          <div class="flex items-center justify-between">
            <span class="text-slate-500">↑ 10 Nov 2025</span>
            <span class="font-bold text-emerald-600">+20 pcs</span>
            <span class="text-slate-600">Purchase Order #PO-0123</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">↓ 6 Nov 2025</span>
            <span class="font-bold text-rose-600">–15 pcs</span>
            <span class="text-slate-600">Used in Job J-26-1098</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">↓ 2 Nov 2025</span>
            <span class="font-bold text-rose-600">–10 pcs</span>
            <span class="text-slate-600">Used in Job J-26-1091</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">↑ 28 Oct 2025</span>
            <span class="font-bold text-emerald-600">+50 pcs</span>
            <span class="text-slate-600">Purchase Order #PO-0118</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">↓ 20 Oct 2025</span>
            <span class="font-bold text-rose-600">–8 pcs</span>
            <span class="text-slate-600">Used in Job J-26-1085</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Add / Edit Inventory Item Modal -->
    <div v-if="showItemModal" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="text-base font-black text-slate-900">{{ isEditing ? 'Edit Inventory Item' : 'Add New Inventory Item' }}</h3>
          <button @click="showItemModal = false" class="text-slate-400 hover:text-slate-700 text-lg font-bold cursor-pointer">✕</button>
        </div>
        <div class="p-6 space-y-3 text-xs">
          <div class="grid grid-cols-4 gap-3">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Icon</label>
              <input v-model="itemForm.icon" type="text" class="w-full px-3 py-2 border border-slate-200 rounded-xl text-center text-base" />
            </div>
            <div class="col-span-3">
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Name *</label>
              <input v-model="itemForm.name" type="text" placeholder="e.g. Moving Box 60L" class="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">SKU *</label>
              <input v-model="itemForm.sku" type="text" placeholder="BOX-60L" class="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label>
              <select v-model="itemForm.category" class="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold">
                <option value="Moving Boxes">Moving Boxes</option>
                <option value="Protection">Protection</option>
                <option value="Equipment">Equipment</option>
                <option value="Packing Supplies">Packing Supplies</option>
                <option value="Tools">Tools</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Subtitle / Description</label>
            <input v-model="itemForm.subtitle" type="text" placeholder="Standard strong box" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stock</label>
              <input v-model.number="itemForm.stock" type="number" min="0" class="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Min Stock</label>
              <input v-model.number="itemForm.minStock" type="number" min="0" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Unit</label>
              <input v-model="itemForm.unit" type="text" placeholder="pcs / rolls" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Location</label>
            <input v-model="itemForm.location" type="text" placeholder="Warehouse / Van 1" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
          </div>
        </div>
        <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
          <button @click="showItemModal = false" class="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer">Cancel</button>
          <button @click="saveItem" :disabled="isSaving" class="px-5 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-50">
            {{ isSaving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Item') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useAdminData } from '~/composables/useAdminData'

const { companySettings, fetchCompanySettings } = useAdminData()

const searchQuery = ref('')
const categoryFilter = ref('all')
const stockStatusFilter = ref('all')
const activeDrawerTab = ref('Overview')
const isDrawerOpen = ref(false)
const showItemModal = ref(false)
const isEditing = ref(false)
const editingOriginalSku = ref('')
const isSaving = ref(false)
const saveNotice = ref('')

const defaultInventoryItems = [
  { icon: '📦', name: 'Moving Box 60L', subtitle: 'Standard strong box', sku: 'BOX-60L', category: 'Moving Boxes', categoryClass: 'bg-blue-50 text-blue-600', stock: 250, minStock: 50, unit: 'pcs', status: 'In Stock', location: 'Warehouse' },
  { icon: '🧥', name: 'Wardrobe Box', subtitle: 'With hanging rail', sku: 'BOX-WARD', category: 'Moving Boxes', categoryClass: 'bg-blue-50 text-blue-600', stock: 30, minStock: 10, unit: 'pcs', status: 'In Stock', location: 'Warehouse' },
  { icon: '📚', name: 'Book Box 40L', subtitle: 'Heavy duty (weight limit)', sku: 'BOX-40L', category: 'Moving Boxes', categoryClass: 'bg-blue-50 text-blue-600', stock: 120, minStock: 30, unit: 'pcs', status: 'In Stock', location: 'Warehouse' },
  { icon: '🛏️', name: 'Moving Blanket', subtitle: 'Professional padded', sku: 'EQ-BLANKET', category: 'Protection', categoryClass: 'bg-purple-50 text-purple-600', stock: 80, minStock: 20, unit: 'pcs', status: 'In Stock', location: 'Van 1' },
  { icon: '🛒', name: 'Furniture Trolley', subtitle: 'Heavy duty, 300kg', sku: 'EQ-TROLLEY', category: 'Equipment', categoryClass: 'bg-amber-50 text-amber-700', stock: 12, minStock: 3, unit: 'pcs', status: 'In Stock', location: 'Warehouse' },
  { icon: '🧻', name: 'Wrapping Plastic', subtitle: 'Stretch film 50cm x 300m', sku: 'SUP-FILM', category: 'Packing Supplies', categoryClass: 'bg-rose-50 text-rose-600', stock: 45, minStock: 10, unit: 'rolls', status: 'In Stock', location: 'Warehouse' },
  { icon: '🎗️', name: 'Packing Tape', subtitle: '48mm x 66m', sku: 'SUP-TAPE', category: 'Packing Supplies', categoryClass: 'bg-rose-50 text-rose-600', stock: 60, minStock: 15, unit: 'rolls', status: 'In Stock', location: 'Warehouse' },
  { icon: '🫧', name: 'Bubble Wrap', subtitle: '1m x 100m', sku: 'SUP-BUBBLE', category: 'Packing Supplies', categoryClass: 'bg-rose-50 text-rose-600', stock: 12, minStock: 5, unit: 'rolls', status: 'Low Stock', location: 'Warehouse' },
  { icon: '📐', name: 'Corner Protectors', subtitle: 'For furniture & frames', sku: 'SUP-CORNER', category: 'Packing Supplies', categoryClass: 'bg-rose-50 text-rose-600', stock: 40, minStock: 10, unit: 'pcs', status: 'In Stock', location: 'Warehouse' },
  { icon: '📜', name: 'Packing Paper', subtitle: '500mm x 250m', sku: 'SUP-PAPER', category: 'Packing Supplies', categoryClass: 'bg-rose-50 text-rose-600', stock: 25, minStock: 10, unit: 'rolls', status: 'In Stock', location: 'Warehouse' },
  { icon: '🪛', name: 'Electric Screwdriver', subtitle: 'Cordless drill driver', sku: 'EQ-SCREW', category: 'Tools', categoryClass: 'bg-emerald-50 text-emerald-700', stock: 8, minStock: 2, unit: 'pcs', status: 'In Stock', location: 'Van 2' },
  { icon: '🧰', name: 'IKEA Assembly Tools', subtitle: 'Complete set', sku: 'EQ-IKEA', category: 'Tools', categoryClass: 'bg-emerald-50 text-emerald-700', stock: 5, minStock: 2, unit: 'sets', status: 'Low Stock', location: 'Van 1' }
]

const inventoryItems = ref([...defaultInventoryItems])
const selectedItem = ref(inventoryItems.value[0])

onMounted(async () => {
  await fetchCompanySettings()
  if (Array.isArray(companySettings.value?.inventoryItems) && companySettings.value.inventoryItems.length > 0) {
    inventoryItems.value = companySettings.value.inventoryItems
    selectedItem.value = inventoryItems.value[0]
  }
})

watch(() => companySettings.value?.inventoryItems, (list) => {
  if (Array.isArray(list) && list.length > 0) {
    inventoryItems.value = list
    if (!selectedItem.value || !list.some(i => i.sku === selectedItem.value.sku)) {
      selectedItem.value = list[0]
    }
  }
}, { deep: true })

const totalUnitsCount = computed(() => inventoryItems.value.reduce((s, i) => s + Number(i.stock || 0), 0))
const inStockCount = computed(() => inventoryItems.value.filter(i => i.status === 'In Stock').length)

const getCategoryClass = (cat) => {
  if (cat === 'Moving Boxes') return 'bg-blue-50 text-blue-600'
  if (cat === 'Protection') return 'bg-purple-50 text-purple-600'
  if (cat === 'Equipment') return 'bg-amber-50 text-amber-700'
  if (cat === 'Tools') return 'bg-emerald-50 text-emerald-700'
  return 'bg-rose-50 text-rose-600'
}

const persistInventory = async () => {
  isSaving.value = true
  try {
    const nextSettings = {
      ...(companySettings.value || {}),
      inventoryItems: inventoryItems.value
    }
    companySettings.value = nextSettings
    await $fetch('/api/admin/settings', {
      method: 'POST',
      body: { settings: nextSettings }
    })
    saveNotice.value = '✓ Saved to database'
    setTimeout(() => { saveNotice.value = '' }, 2500)
  } catch (err) {
    console.error('Failed to save inventory:', err)
  } finally {
    isSaving.value = false
  }
}

const itemForm = ref({
  icon: '📦',
  name: '',
  subtitle: '',
  sku: '',
  category: 'Moving Boxes',
  stock: 10,
  minStock: 5,
  unit: 'pcs',
  location: 'Warehouse'
})

const openAddModal = () => {
  isEditing.value = false
  editingOriginalSku.value = ''
  itemForm.value = {
    icon: '📦',
    name: '',
    subtitle: '',
    sku: `ITEM-${Math.floor(100 + Math.random() * 900)}`,
    category: 'Moving Boxes',
    stock: 20,
    minStock: 5,
    unit: 'pcs',
    location: 'Warehouse'
  }
  showItemModal.value = true
}

const openEditModal = (item) => {
  isEditing.value = true
  editingOriginalSku.value = item.sku
  itemForm.value = {
    icon: item.icon || '📦',
    name: item.name || '',
    subtitle: item.subtitle || '',
    sku: item.sku || '',
    category: item.category || 'Moving Boxes',
    stock: Number(item.stock || 0),
    minStock: Number(item.minStock || 0),
    unit: item.unit || 'pcs',
    location: item.location || 'Warehouse'
  }
  showItemModal.value = true
}

const saveItem = async () => {
  if (!itemForm.value.name.trim() || !itemForm.value.sku.trim()) return
  const stockNum = Number(itemForm.value.stock || 0)
  const minNum = Number(itemForm.value.minStock || 0)
  const built = {
    ...itemForm.value,
    stock: stockNum,
    minStock: minNum,
    categoryClass: getCategoryClass(itemForm.value.category),
    status: stockNum <= minNum ? 'Low Stock' : 'In Stock'
  }
  if (isEditing.value) {
    const idx = inventoryItems.value.findIndex(i => i.sku === editingOriginalSku.value)
    if (idx !== -1) {
      inventoryItems.value.splice(idx, 1, built)
    } else {
      inventoryItems.value.unshift(built)
    }
  } else {
    inventoryItems.value.unshift(built)
  }
  selectedItem.value = built
  showItemModal.value = false
  await persistInventory()
}

const deleteItem = async (item) => {
  inventoryItems.value = inventoryItems.value.filter(i => i.sku !== item.sku)
  if (selectedItem.value?.sku === item.sku) {
    selectedItem.value = inventoryItems.value[0] || null
  }
  await persistInventory()
}

const adjustStock = async (item, delta) => {
  const nextStock = Math.max(0, Number(item.stock || 0) + delta)
  item.stock = nextStock
  item.status = nextStock <= Number(item.minStock || 0) ? 'Low Stock' : 'In Stock'
  await persistInventory()
}

const exportInventoryCsv = () => {
  const headers = ['SKU', 'Name', 'Category', 'Stock', 'MinStock', 'Unit', 'Status', 'Location']
  const rows = inventoryItems.value.map(i => [i.sku, i.name, i.category, i.stock, i.minStock, i.unit, i.status, i.location])
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'moveit-inventory.csv'
  a.click()
  URL.revokeObjectURL(url)
}

const filteredItems = computed(() => {
  return inventoryItems.value.filter(item => {
    if (categoryFilter.value !== 'all' && item.category !== categoryFilter.value) return false
    if (stockStatusFilter.value !== 'all' && item.status !== stockStatusFilter.value) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      return item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q)
    }
    return true
  })
})
// Checkbox selection state
const selectedSkus = ref([])

const isAllSelected = computed(() => {
  if (filteredItems.value.length === 0) return false
  return filteredItems.value.every(item => selectedSkus.value.includes(item.sku))
})

const isSomeSelected = computed(() => {
  return !isAllSelected.value && filteredItems.value.some(item => selectedSkus.value.includes(item.sku))
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    const visibleSkus = new Set(filteredItems.value.map(item => item.sku))
    selectedSkus.value = selectedSkus.value.filter(sku => !visibleSkus.has(sku))
  } else {
    const set = new Set(selectedSkus.value)
    filteredItems.value.forEach(item => set.add(item.sku))
    selectedSkus.value = Array.from(set)
  }
}

const toggleSelectItem = (sku) => {
  const index = selectedSkus.value.indexOf(sku)
  if (index > -1) {
    selectedSkus.value.splice(index, 1)
  } else {
    selectedSkus.value.push(sku)
  }
}
</script>

