import { Link } from "react-router-dom"
import SectionHeader from "../components/SectionHeader"
import { writingDeskGroups } from "./writingDeskChoices"
import "./WritingDesk.css"

export default function WritingDesk() {
  return (
    <div className="writing-desk">
      <header className="writing-desk-intro">
        <h1>What will you create?</h1>
      </header>
      {writingDeskGroups.map(group => (
        <section className="writing-desk-group" key={group.id} aria-labelledby={group.id}>
          <SectionHeader id={group.id} title={group.title} />
          <div className="writing-desk-grid">
            {group.choices.map(({ label, path, icon, description }, index) => (
              <Link
                key={label}
                className="writing-desk-choice"
                to={`/writer/${path}`}
                aria-label={label}
                aria-describedby={`${group.id}-icon-${index}`}
              >
                <img className="artwork-icon" data-artwork={path} id={`${group.id}-icon-${index}`} src={icon} alt={description} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
