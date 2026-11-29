export default function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">{title}</h1>
      <p className="text-muted mt-2">Coming soon.</p>
    </div>
  )
}