import "./SectionHeader.css"

type SectionHeaderProps = {
  id: string
  title: string
}

export default function SectionHeader({ id, title }: SectionHeaderProps) {
  return (
    <h2 id={id} className="section-header">
      {title}
    </h2>
  )
}
