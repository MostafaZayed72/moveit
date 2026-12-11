export type PermissionLevel = 'none' | 'view' | 'edit'

export interface AdminModuleDef {
  id: string
  label: string
}

export const ADMIN_MODULES: AdminModuleDef[] = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'leads', label: 'Leads & Quotations' },
  { id: 'jobs', label: 'Moving Jobs' },
  { id: 'calendar', label: 'Moving Calendar' },
  { id: 'customers', label: 'Customers' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'vehicles', label: 'Vehicles' },
  { id: 'team', label: 'Team & Crew' },
  { id: 'financials', label: 'Finances' },
  { id: 'reports', label: 'Reports' },
  { id: 'blog', label: 'Blog & Articles' },
  { id: 'services', label: 'Moving Services' },
  { id: 'automation', label: 'Automation' },
  { id: 'settings', label: 'Settings' }
]

export const getFullEditPermissions = (): Record<string, PermissionLevel> => {
  const perms: Record<string, PermissionLevel> = {}
  for (const mod of ADMIN_MODULES) {
    perms[mod.id] = 'edit'
  }
  return perms
}

export const getRoleDefaultPermissions = (role: string): Record<string, PermissionLevel> => {
  const r = String(role || '').toLowerCase()
  const perms: Record<string, PermissionLevel> = {}
  for (const mod of ADMIN_MODULES) {
    perms[mod.id] = 'none'
  }

  if (r === 'admin') {
    return getFullEditPermissions()
  }

  if (r === 'office manager') {
    for (const mod of ADMIN_MODULES) {
      perms[mod.id] = mod.id === 'settings' ? 'view' : 'edit'
    }
    return perms
  }

  if (r === 'move coordinator') {
    perms.overview = 'view'
    perms.leads = 'edit'
    perms.jobs = 'edit'
    perms.calendar = 'edit'
    perms.customers = 'edit'
    perms.inventory = 'edit'
    perms.vehicles = 'edit'
    perms.team = 'view'
    perms.financials = 'view'
    perms.reports = 'view'
    perms.blog = 'edit'
    perms.services = 'edit'
    perms.automation = 'view'
    return perms
  }

  if (r === 'lead mover') {
    perms.overview = 'view'
    perms.jobs = 'edit'
    perms.calendar = 'view'
    perms.inventory = 'view'
    perms.vehicles = 'view'
    perms.team = 'view'
    return perms
  }

  // Mover / Driver / Driver & Mover
  perms.overview = 'view'
  perms.jobs = 'view'
  perms.calendar = 'view'
  perms.inventory = 'view'
  perms.vehicles = 'view'
  return perms
}

export const summarizePermissions = (perms?: Record<string, PermissionLevel> | null) => {
  if (!perms) return { editCount: 0, viewCount: 0, noneCount: ADMIN_MODULES.length }
  let editCount = 0
  let viewCount = 0
  let noneCount = 0
  for (const mod of ADMIN_MODULES) {
    const lvl = perms[mod.id] || 'none'
    if (lvl === 'edit') editCount++
    else if (lvl === 'view') viewCount++
    else noneCount++
  }
  return { editCount, viewCount, noneCount }
}
