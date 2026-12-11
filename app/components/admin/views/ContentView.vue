<template>
  <div class="space-y-6">
    <!-- Top Section Tabs & Action Bar -->
    <div class="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
        <button
          @click="activeTab = 'blog'"
          :class="activeTab === 'blog' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
        >
          <span>Blog Posts &amp; Guides</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-50 text-[#DC2626]">{{ blogPosts.length }}</span>
        </button>
        <button
          @click="activeTab = 'services'"
          :class="activeTab === 'services' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
        >
          <span>Moving Services</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-50 text-[#DC2626]">{{ services.length }}</span>
        </button>
      </div>

      <div class="flex items-center gap-2.5">
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="activeTab === 'blog' ? 'Search articles...' : 'Search services...'"
          class="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-red-500 w-48 sm:w-64"
        />
        <button
          v-if="activeTab === 'blog'"
          @click="openAddBlogModal"
          class="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
        >
          <span>+</span>
          <span>New Article</span>
        </button>
        <button
          v-else
          @click="openAddServiceModal"
          class="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
        >
          <span>+</span>
          <span>New Service</span>
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="py-16 text-center text-xs text-slate-500 bg-white rounded-3xl border border-slate-200/80">
      Loading website content from Supabase...
    </div>

    <!-- TAB 1: BLOG POSTS & GUIDES -->
    <div v-else-if="activeTab === 'blog'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="post in filteredBlogPosts"
        :key="post.id"
        class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
      >
        <div class="h-44 bg-slate-100 relative overflow-hidden">
          <img
            v-if="post.image"
            :src="post.image"
            :alt="post.title_en"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
            No Cover Image
          </div>
          <span class="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/80 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">
            {{ post.category_en || 'Guide' }}
          </span>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div class="space-y-1.5">
            <h3 class="text-sm font-black text-slate-900 line-clamp-2">{{ post.title_en }}</h3>
            <p v-if="post.title_nl" class="text-[11px] font-semibold text-slate-400 line-clamp-1">NL: {{ post.title_nl }}</p>
            <p class="text-xs text-slate-500 line-clamp-2">{{ post.desc_en }}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400 font-mono">{{ post.date || 'No date' }}</span>
            <div class="flex items-center gap-1.5">
              <button
                @click="openSectionsModal('blog', post)"
                class="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-[#DC2626] text-[11px] font-bold rounded-lg cursor-pointer"
              >
                Sections
              </button>
              <button
                @click="openEditBlogModal(post)"
                class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg cursor-pointer"
              >
                Edit
              </button>
              <button
                @click="deleteBlogPost(post)"
                class="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold rounded-lg cursor-pointer"
                title="Delete"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="filteredBlogPosts.length === 0"
        class="col-span-full py-16 text-center text-xs text-slate-500 bg-white rounded-3xl border border-slate-200/80"
      >
        No blog articles found. Click "+ New Article" to publish your first guide.
      </div>
    </div>

    <!-- TAB 2: MOVING SERVICES -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div
        v-for="service in filteredServices"
        :key="service.id"
        class="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-5"
      >
        <div class="w-full sm:w-36 h-36 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
          <img
            v-if="service.image"
            :src="service.image"
            :alt="service.title_en"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
            No Image
          </div>
        </div>

        <div class="flex-1 flex flex-col justify-between space-y-3 min-w-0">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-black text-slate-900 truncate">{{ service.title_en }}</h3>
              <span class="text-[10px] font-mono text-slate-400 shrink-0">/{{ service.slug }}</span>
            </div>
            <p v-if="service.title_nl" class="text-[11px] font-semibold text-slate-400 truncate">NL: {{ service.title_nl }}</p>
            <p class="text-xs text-slate-500 line-clamp-3">{{ service.description_en }}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
            <button
              @click="openSectionsModal('service', service)"
              class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#DC2626] text-[11px] font-bold rounded-lg cursor-pointer"
            >
              Sections
            </button>
            <button
              @click="openEditServiceModal(service)"
              class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg cursor-pointer"
            >
              Edit
            </button>
            <button
              @click="deleteService(service)"
              class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold rounded-lg cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="filteredServices.length === 0"
        class="col-span-full py-16 text-center text-xs text-slate-500 bg-white rounded-3xl border border-slate-200/80"
      >
        No services found. Click "+ New Service" to add one.
      </div>
    </div>

    <!-- BLOG POST MODAL -->
    <div
      v-if="showBlogModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showBlogModal = false"
    >
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div>
            <h3 class="text-base font-black text-slate-900">{{ isEditing ? 'Edit Blog Article' : 'Publish New Blog Article' }}</h3>
            <p class="text-[11px] text-slate-500">Synced live with /blog on the public website</p>
          </div>
          <button @click="showBlogModal = false" class="text-slate-400 hover:text-slate-700 text-lg cursor-pointer">✕</button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Title (English) *</label>
              <input v-model="blogForm.title_en" @blur="autoSlug(blogForm, blogForm.title_en)" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Title (Dutch / NL)</label>
              <input v-model="blogForm.title_nl" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">URL Slug *</label>
              <input v-model="blogForm.slug" type="text" placeholder="moving-tips-maastricht" class="w-full p-2.5 border border-slate-300 rounded-xl font-mono" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Category (EN)</label>
              <input v-model="blogForm.category_en" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Category (NL)</label>
              <input v-model="blogForm.category_nl" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Publish Date</label>
              <input v-model="blogForm.date" type="date" class="w-full p-2.5 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Cover Image URL</label>
              <div class="flex gap-2">
                <input v-model="blogForm.image" type="text" placeholder="https://..." class="flex-1 p-2.5 border border-slate-300 rounded-xl" />
                <label class="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold cursor-pointer shrink-0">
                  Upload
                  <input type="file" accept="image/*" class="hidden" @change="(e) => handleImageUpload(e, blogForm)" />
                </label>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Short Summary (EN)</label>
              <textarea v-model="blogForm.desc_en" rows="2" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Short Summary (NL)</label>
              <textarea v-model="blogForm.desc_nl" rows="2" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Article Content (EN)</label>
              <textarea v-model="blogForm.content_en" rows="4" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Article Content (NL)</label>
              <textarea v-model="blogForm.content_nl" rows="4" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2">
          <button @click="showBlogModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Cancel</button>
          <button @click="saveBlogPost" :disabled="isSaving" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer">
            {{ isSaving ? 'Saving...' : 'Save Article' }}
          </button>
        </div>
      </div>
    </div>

    <!-- SERVICE MODAL -->
    <div
      v-if="showServiceModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showServiceModal = false"
    >
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div>
            <h3 class="text-base font-black text-slate-900">{{ isEditing ? 'Edit Moving Service' : 'Add New Moving Service' }}</h3>
            <p class="text-[11px] text-slate-500">Synced live with /services on the public website</p>
          </div>
          <button @click="showServiceModal = false" class="text-slate-400 hover:text-slate-700 text-lg cursor-pointer">✕</button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Service Title (EN) *</label>
              <input v-model="serviceForm.title_en" @blur="autoSlug(serviceForm, serviceForm.title_en)" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Service Title (NL)</label>
              <input v-model="serviceForm.title_nl" type="text" class="w-full p-2.5 border border-slate-300 rounded-xl font-bold" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">URL Slug *</label>
              <input v-model="serviceForm.slug" type="text" placeholder="student-moving" class="w-full p-2.5 border border-slate-300 rounded-xl font-mono" />
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Image URL</label>
              <div class="flex gap-2">
                <input v-model="serviceForm.image" type="text" placeholder="https://..." class="flex-1 p-2.5 border border-slate-300 rounded-xl" />
                <label class="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold cursor-pointer shrink-0">
                  Upload
                  <input type="file" accept="image/*" class="hidden" @change="(e) => handleImageUpload(e, serviceForm)" />
                </label>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Description (EN)</label>
              <textarea v-model="serviceForm.description_en" rows="4" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Description (NL)</label>
              <textarea v-model="serviceForm.description_nl" rows="4" class="w-full p-2.5 border border-slate-300 rounded-xl"></textarea>
            </div>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2">
          <button @click="showServiceModal = false" class="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Cancel</button>
          <button @click="saveService" :disabled="isSaving" class="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer">
            {{ isSaving ? 'Saving...' : 'Save Service' }}
          </button>
        </div>
      </div>
    </div>

    <!-- SUB-SECTIONS MANAGER MODAL -->
    <div
      v-if="showSectionsModal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showSectionsModal = false"
    >
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div>
            <h3 class="text-base font-black text-slate-900">Manage Page Sections</h3>
            <p class="text-[11px] text-slate-500">{{ sectionTarget?.title_en }}</p>
          </div>
          <button @click="showSectionsModal = false" class="text-slate-400 hover:text-slate-700 text-lg cursor-pointer">✕</button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div class="font-black text-slate-800">Add New Section</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input v-model="newSectionForm.title_en" type="text" placeholder="Section Title (EN)" class="p-2 bg-white border border-slate-300 rounded-xl font-bold" />
              <input v-model="newSectionForm.title_nl" type="text" placeholder="Section Title (NL)" class="p-2 bg-white border border-slate-300 rounded-xl font-bold" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea v-model="newSectionForm.content_en" rows="2" placeholder="Section Content (EN)" class="p-2 bg-white border border-slate-300 rounded-xl"></textarea>
              <textarea v-model="newSectionForm.content_nl" rows="2" placeholder="Section Content (NL)" class="p-2 bg-white border border-slate-300 rounded-xl"></textarea>
            </div>
            <div class="flex justify-end">
              <button @click="addSection" class="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold rounded-xl cursor-pointer">
                + Add Section
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <div
              v-for="sec in sectionsList"
              :key="sec.id"
              class="p-4 bg-white border border-slate-200 rounded-2xl flex items-start justify-between gap-3"
            >
              <div class="space-y-1 min-w-0">
                <div class="font-bold text-slate-900">{{ sec.title_en }} <span v-if="sec.title_nl" class="text-slate-400 font-normal">/ {{ sec.title_nl }}</span></div>
                <p class="text-slate-500 whitespace-pre-line">{{ sec.content_en }}</p>
              </div>
              <button @click="deleteSection(sec)" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg shrink-0 cursor-pointer">
                Delete
              </button>
            </div>
            <div v-if="sectionsList.length === 0" class="py-8 text-center text-slate-400">
              No extra sections yet.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  initialTab: {
    type: String,
    default: 'blog'
  }
})

const { $supabase } = useNuxtApp()

const activeTab = ref(props.initialTab === 'services' ? 'services' : 'blog')
watch(() => props.initialTab, (val) => {
  if (val === 'blog' || val === 'services') {
    activeTab.value = val
  }
})

const isLoading = ref(true)
const isSaving = ref(false)
const searchQuery = ref('')
const blogPosts = ref([])
const services = ref([])

const showBlogModal = ref(false)
const showServiceModal = ref(false)
const isEditing = ref(false)
const selectedItem = ref(null)

const blogForm = ref({
  slug: '',
  title_en: '',
  title_nl: '',
  category_en: 'Moving Guide',
  category_nl: 'Verhuisgids',
  desc_en: '',
  desc_nl: '',
  content_en: '',
  content_nl: '',
  image: '',
  date: new Date().toISOString().split('T')[0]
})

const serviceForm = ref({
  slug: '',
  title_en: '',
  title_nl: '',
  description_en: '',
  description_nl: '',
  image: ''
})

const showSectionsModal = ref(false)
const sectionKind = ref('blog')
const sectionTarget = ref(null)
const sectionsList = ref([])
const newSectionForm = ref({
  title_en: '',
  title_nl: '',
  content_en: '',
  content_nl: ''
})

const filteredBlogPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return blogPosts.value
  return blogPosts.value.filter(p =>
    String(p.title_en || '').toLowerCase().includes(q) ||
    String(p.title_nl || '').toLowerCase().includes(q) ||
    String(p.category_en || '').toLowerCase().includes(q)
  )
})

const filteredServices = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return services.value
  return services.value.filter(s =>
    String(s.title_en || '').toLowerCase().includes(q) ||
    String(s.title_nl || '').toLowerCase().includes(q) ||
    String(s.slug || '').toLowerCase().includes(q)
  )
})

const autoSlug = (targetObj, titleVal) => {
  if (targetObj.slug || !titleVal) return
  targetObj.slug = String(titleVal)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const fetchContent = async () => {
  if (!$supabase) {
    isLoading.value = false
    return
  }
  isLoading.value = true
  try {
    const [blogsRes, servRes] = await Promise.all([
      $supabase.from('blog_posts').select('*').order('created_at', { ascending: false }),
      $supabase.from('services').select('*').order('id')
    ])
    if (blogsRes.data) blogPosts.value = blogsRes.data
    if (servRes.data) services.value = servRes.data
  } catch (err) {
    console.error('Error loading CMS content:', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchContent()
})

const handleImageUpload = async (event, targetObj) => {
  const file = event?.target?.files?.[0]
  if (!file) return
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch('/api/upload', { method: 'POST', body: fd })
    if (res?.url) {
      targetObj.image = res.url
    }
  } catch (err) {
    console.error('Upload error:', err)
    alert('Image upload failed. You can paste a direct image URL instead.')
  }
}

const openAddBlogModal = () => {
  isEditing.value = false
  selectedItem.value = null
  blogForm.value = {
    slug: '',
    title_en: '',
    title_nl: '',
    category_en: 'Moving Guide',
    category_nl: 'Verhuisgids',
    desc_en: '',
    desc_nl: '',
    content_en: '',
    content_nl: '',
    image: '',
    date: new Date().toISOString().split('T')[0]
  }
  showBlogModal.value = true
}

const openEditBlogModal = (post) => {
  isEditing.value = true
  selectedItem.value = post
  blogForm.value = { ...post }
  showBlogModal.value = true
}

const saveBlogPost = async () => {
  if (!$supabase || !blogForm.value.title_en || !blogForm.value.slug) {
    alert('Please enter article title and URL slug.')
    return
  }
  isSaving.value = true
  try {
    const payload = { ...blogForm.value }
    if (isEditing.value && selectedItem.value) {
      const { error } = await $supabase.from('blog_posts').update(payload).eq('id', selectedItem.value.id)
      if (error) throw error
      const idx = blogPosts.value.findIndex(b => b.id === selectedItem.value.id)
      if (idx !== -1) blogPosts.value[idx] = { ...selectedItem.value, ...payload }
    } else {
      const { data, error } = await $supabase.from('blog_posts').insert([payload]).select()
      if (error) throw error
      if (data?.[0]) blogPosts.value.unshift(data[0])
    }
    showBlogModal.value = false
  } catch (err) {
    console.error('Error saving blog post:', err)
    alert('Failed to save article: ' + (err.message || 'Unknown error'))
  } finally {
    isSaving.value = false
  }
}

const deleteBlogPost = async (post) => {
  if (!$supabase || !window.confirm(`Delete "${post.title_en}" permanently?`)) return
  try {
    const { error } = await $supabase.from('blog_posts').delete().eq('id', post.id)
    if (error) throw error
    blogPosts.value = blogPosts.value.filter(b => b.id !== post.id)
  } catch (err) {
    alert('Failed to delete article: ' + (err.message || 'Unknown error'))
  }
}

const openAddServiceModal = () => {
  isEditing.value = false
  selectedItem.value = null
  serviceForm.value = {
    slug: '',
    title_en: '',
    title_nl: '',
    description_en: '',
    description_nl: '',
    image: ''
  }
  showServiceModal.value = true
}

const openEditServiceModal = (service) => {
  isEditing.value = true
  selectedItem.value = service
  serviceForm.value = { ...service }
  showServiceModal.value = true
}

const saveService = async () => {
  if (!$supabase || !serviceForm.value.title_en || !serviceForm.value.slug) {
    alert('Please enter service title and URL slug.')
    return
  }
  isSaving.value = true
  try {
    const payload = { ...serviceForm.value }
    if (isEditing.value && selectedItem.value) {
      const { error } = await $supabase.from('services').update(payload).eq('id', selectedItem.value.id)
      if (error) throw error
      const idx = services.value.findIndex(s => s.id === selectedItem.value.id)
      if (idx !== -1) services.value[idx] = { ...selectedItem.value, ...payload }
    } else {
      const { data, error } = await $supabase.from('services').insert([payload]).select()
      if (error) throw error
      if (data?.[0]) services.value.unshift(data[0])
    }
    showServiceModal.value = false
  } catch (err) {
    console.error('Error saving service:', err)
    alert('Failed to save service: ' + (err.message || 'Unknown error'))
  } finally {
    isSaving.value = false
  }
}

const deleteService = async (service) => {
  if (!$supabase || !window.confirm(`Delete "${service.title_en}" permanently?`)) return
  try {
    const { error } = await $supabase.from('services').delete().eq('id', service.id)
    if (error) throw error
    services.value = services.value.filter(s => s.id !== service.id)
  } catch (err) {
    alert('Failed to delete service: ' + (err.message || 'Unknown error'))
  }
}

const openSectionsModal = async (kind, item) => {
  sectionKind.value = kind
  sectionTarget.value = item
  sectionsList.value = []
  newSectionForm.value = { title_en: '', title_nl: '', content_en: '', content_nl: '' }
  showSectionsModal.value = true
  if (!$supabase) return
  try {
    const table = kind === 'blog' ? 'blog_sections' : 'service_sections'
    const fk = kind === 'blog' ? 'blog_id' : 'service_id'
    const { data } = await $supabase.from(table).select('*').eq(fk, item.id).order('sort_order')
    if (data) sectionsList.value = data
  } catch (err) {
    console.error('Error loading sections:', err)
  }
}

const addSection = async () => {
  if (!$supabase || !sectionTarget.value || !newSectionForm.value.title_en) return
  try {
    const table = sectionKind.value === 'blog' ? 'blog_sections' : 'service_sections'
    const fk = sectionKind.value === 'blog' ? 'blog_id' : 'service_id'
    const payload = {
      [fk]: sectionTarget.value.id,
      ...newSectionForm.value,
      sort_order: sectionsList.value.length + 1
    }
    const { data, error } = await $supabase.from(table).insert([payload]).select()
    if (error) throw error
    if (data?.[0]) sectionsList.value.push(data[0])
    newSectionForm.value = { title_en: '', title_nl: '', content_en: '', content_nl: '' }
  } catch (err) {
    alert('Failed to add section: ' + (err.message || 'Unknown error'))
  }
}

const deleteSection = async (sec) => {
  if (!$supabase) return
  try {
    const table = sectionKind.value === 'blog' ? 'blog_sections' : 'service_sections'
    const { error } = await $supabase.from(table).delete().eq('id', sec.id)
    if (error) throw error
    sectionsList.value = sectionsList.value.filter(s => s.id !== sec.id)
  } catch (err) {
    alert('Failed to delete section: ' + (err.message || 'Unknown error'))
  }
}

defineExpose({
  openAddCurrent: () => {
    if (activeTab.value === 'services') openAddServiceModal()
    else openAddBlogModal()
  }
})
</script>
