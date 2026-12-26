import { useState } from "react"
import SectionHeader from "../components/SectionHeader"
import universe from "../assets/018-universe.svg"
import series from "../assets/series-book.png"
import project from "../assets/knowledge.png"
import scene from "../assets/013-fortune-telling.svg"
import character from "../assets/003-woman.svg"
import location from "../assets/michigan.png"
import item from "../assets/018-cauldron.svg"
import storyPoint from "../assets/019-spell.svg"
import note from "../assets/sticky-note.png"
import image from "../assets/tarot-card (1).png"
import panel from "../assets/005-mobile-phone.svg"
import "./WritingDesk.css"

const groups = [
  {
    id: "worlds-projects",
    title: "Worlds & projects",
    choices: [
      { label: "Universe", icon: universe, description: "A star-filled purple sky with planets." },
      { label: "Series", icon: series, description: "Three colorful books." },
      { label: "Project", icon: project, description: "An open book with glowing light bulbs on its pages." },
    ],
  },
  {
    id: "story-worldbuilding",
    title: "Story & worldbuilding",
    choices: [
      { label: "Scene", icon: scene, description: "Hands surrounding a glowing purple crystal ball." },
      { label: "Character", icon: character, description: "A person with dark hair in a bun against a starry blue background." },
      { label: "Location", icon: location, description: "A large brick building with towers, surrounded by trees." },
      { label: "Item", icon: item, description: "A dark cauldron surrounded by bubbles and mushrooms." },
      { label: "Story point", icon: storyPoint, description: "A hand holding a purple crystal ball with an eye inside." },
    ],
  },
  {
    id: "notes-extras",
    title: "Notes & extras",
    choices: [
      { label: "Note", icon: note, description: "A pink note held by a red binder clip." },
      { label: "Image", icon: image, description: "Two purple tarot cards, one with a crescent moon and one with an eye." },
      { label: "Panel", icon: panel, description: "A mobile phone on a purple background with a speech bubble." },
    ],
  },
]

export default function WritingDesk() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="writing-desk">
      <header className="writing-desk-intro">
        <h1>What will you create?</h1>
      </header>
      {groups.map(group => (
        <section className="writing-desk-group" key={group.id} aria-labelledby={group.id}>
          <SectionHeader id={group.id} title={group.title} />
          <div className="writing-desk-grid">
            {group.choices.map(({ label, icon, description }, index) => (
              <button
                key={label}
                className="writing-desk-choice"
                type="button"
                aria-label={label}
                aria-describedby={`${group.id}-icon-${index}`}
                aria-pressed={selected === label}
                onClick={() => setSelected(label)}
              >
                <img id={`${group.id}-icon-${index}`} src={icon} alt={description} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
