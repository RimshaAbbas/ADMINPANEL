import { supabase } from './supabase'

export type Role = 'super_admin' | 'editor' | 'viewer'

export interface UserRole {
  id: string
  user_id: string
  email: string
  role: Role
  created_at: string
  last_login: string
}

// Get current user's role
export async function getMyRole(): Promise<Role | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .single()

  return (data?.role as Role) || null
}

// Get all users with roles
export async function getAllUsers(): Promise<UserRole[]> {
  const { data } = await supabase
    .from('user_roles')
    .select('*')
    .order('created_at', { ascending: true })

  return data || []
}

// Update a user's role (super_admin only)
export async function updateUserRole(userId: string, role: Role): Promise<boolean> {
  const { error } = await supabase
    .from('user_roles')
    .update({ role })
    .eq('user_id', userId)

  return !error
}

// Update last login
export async function updateLastLogin(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('user_roles')
    .update({ last_login: new Date().toISOString() })
    .eq('user_id', user.id)
}

// Role permission checks
export const canEdit   = (role: Role | null) => role === 'super_admin' || role === 'editor'
export const canDelete = (role: Role | null) => role === 'super_admin'
export const canManageUsers = (role: Role | null) => role === 'super_admin'

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  editor: 'Editor',
  viewer: 'Viewer',
}

export const ROLE_COLORS: Record<Role, string> = {
  super_admin: '#ec4899',
  editor: '#a855f7',
  viewer: '#6b7280',
}