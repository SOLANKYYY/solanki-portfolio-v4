export default function SectionHeading({ number, label, id, title, accent, description }) {
  return (
    <header className="portfolio-section-heading">
      <div><p className="section-kicker">{number} / {label}</p><h2 id={id}>{title} <em className="metallic-text">{accent}</em></h2></div>
      {description && <p className="section-description">{description}</p>}
    </header>
  )
}
