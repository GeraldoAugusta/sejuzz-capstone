export default function Kartu({ children, className = '' }) {
  return (
    <section className={`kartu ${className}`}>
      {children}
    </section>
  )
}
