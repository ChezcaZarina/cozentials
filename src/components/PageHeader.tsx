export default function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className='font-display text-4xl font-semibold'>{title}</h1>
      <p className='mt-1 text-muted'>{subtitle}</p>
    </div>
  )
}