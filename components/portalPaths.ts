const SIGN_IN = ['/portal/login', '/portal/admin/login', '/portal/forgot', '/portal/reset', '/portal/set-password', '/portal/access']

/** True on the signed-in portal pages, which use quieter page chrome than the public site. */
export const inPortal = (pathname: string) =>
  (pathname === '/portal' || pathname.startsWith('/portal/')) && !SIGN_IN.some((p) => pathname === p || pathname.startsWith(`${p}/`))
