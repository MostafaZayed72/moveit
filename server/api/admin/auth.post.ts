import { serverSupabaseClient } from '#supabase/server'
import { getFullEditPermissions, getRoleDefaultPermissions } from '~/utils/adminPermissions'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const inputEmail = String(body?.email || '').trim().toLowerCase()
  const inputPassword = String(body?.password || '')

  if (!inputEmail || !inputPassword) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  // 1. Master Admin account from runtime config
  if (
    config.adminEmail &&
    config.adminPassword &&
    inputEmail === String(config.adminEmail).trim().toLowerCase() &&
    inputPassword === String(config.adminPassword)
  ) {
    return {
      success: true,
      user: {
        id: 'master-admin',
        name: 'Admin',
        email: config.adminEmail,
        role: 'Admin',
        permissions: getFullEditPermissions()
      }
    }
  }

  // 2. Staff accounts stored in Supabase company_settings.team_members
  try {
    const supabase = await serverSupabaseClient(event)
    if (supabase) {
      const { data, error } = await supabase
        .from('company_settings')
        .select('team_members')
        .eq('id', 'default')
        .maybeSingle()

      if (!error && Array.isArray(data?.team_members)) {
        const matched = data.team_members.find(
          (m: any) =>
            String(m?.email || '').trim().toLowerCase() === inputEmail &&
            String(m?.password || '') !== '' &&
            String(m?.password || '') === inputPassword
        )

        if (matched) {
          if (matched.active === false) {
            throw createError({ statusCode: 403, statusMessage: 'Account is suspended. Contact Admin.' })
          }
          const permissions =
            matched.permissions && typeof matched.permissions === 'object'
              ? matched.permissions
              : getRoleDefaultPermissions(matched.role || 'Mover')

          return {
            success: true,
            user: {
              id: matched.id,
              name: matched.name,
              email: matched.email,
              role: matched.role || 'Mover',
              permissions
            }
          }
        }
      }
    }
  } catch (err: any) {
    if (err?.statusCode === 403) throw err
    console.warn('Staff auth lookup error:', err)
  }

  throw createError({ statusCode: 401, statusMessage: 'Incorrect email or password' })
})
