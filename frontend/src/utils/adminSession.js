export function isAdminSession() {
  try {
    if (!sessionStorage.getItem('jwt_token')) {
      return false
    }

    const adminUser = JSON.parse(sessionStorage.getItem('panelassist_admin_user'))
    return adminUser?.role === 'session_admin'
  } catch {
    return false
  }
}
