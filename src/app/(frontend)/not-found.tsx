import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="wrap section" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <h1 className="display">
        Page not <em>found.</em>
      </h1>
      <p className="lead">The page you are looking for has moved or no longer exists.</p>
      <Link href="/" className="btn btn-primary">
        Back to home
      </Link>
    </section>
  )
}
