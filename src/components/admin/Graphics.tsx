/** Brand marks for the CMS: the arch icon in the nav, the wordmark on the login page. */

export function AdminIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2B1A22" />
      <path d="M20 50V30a12 12 0 0 1 24 0v20" fill="none" stroke="#E8A3B4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#2B1A22" />
        <path d="M20 50V30a12 12 0 0 1 24 0v20" fill="none" stroke="#E8A3B4" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span style={{ fontFamily: 'Georgia, serif', fontSize: 26, color: 'var(--theme-text)' }}>Website CMS</span>
        <span style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#A67C4E' }}>Female Hair Transplant Malaysia</span>
      </div>
    </div>
  )
}
