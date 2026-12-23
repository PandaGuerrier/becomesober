import { PERMISSIONS } from '#users/enums/permission'
import type User from '#users/models/user'

export type GlobalPermissions = {
  manageUsers: boolean
  manageRoles: boolean
  viewStats: boolean
  sendPushes: boolean
}

export const EMPTY_GLOBAL_PERMISSIONS: GlobalPermissions = {
  manageUsers: false,
  manageRoles: false,
  viewStats: false,
  sendPushes: false,
}

export async function globalPermissions(user: User | undefined): Promise<GlobalPermissions> {
  if (!user) return EMPTY_GLOBAL_PERMISSIONS
  return {
    manageUsers: await user.hasPermission(PERMISSIONS.usersViewList),
    manageRoles: await user.hasPermission(PERMISSIONS.rolesViewList),
    viewStats: await user.hasPermission(PERMISSIONS.statsView),
    sendPushes: await user.hasPermission(PERMISSIONS.pushBroadcast),
  }
}
