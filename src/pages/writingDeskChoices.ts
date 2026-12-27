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

export const writingDeskGroups = [
  {
    id: "worlds-projects",
    title: "Worlds & projects",
    choices: [
      { label: "Universe", path: "universe", icon: universe, description: "A star-filled purple sky with planets." },
      { label: "Series", path: "series", icon: series, description: "Three colorful books." },
      { label: "Project", path: "project", icon: project, description: "An open book with glowing light bulbs on its pages." },
    ],
  },
  {
    id: "story-worldbuilding",
    title: "Story & worldbuilding",
    choices: [
      { label: "Scene", path: "scene", icon: scene, description: "Hands surrounding a glowing purple crystal ball." },
      { label: "Character", path: "character", icon: character, description: "A person with dark hair in a bun against a starry blue background." },
      { label: "Location", path: "location", icon: location, description: "A large brick building with towers, surrounded by trees." },
      { label: "Item", path: "item", icon: item, description: "A dark cauldron surrounded by bubbles and mushrooms." },
      { label: "Story point", path: "story-point", icon: storyPoint, description: "A hand holding a purple crystal ball with an eye inside." },
    ],
  },
  {
    id: "notes-extras",
    title: "Notes & extras",
    choices: [
      { label: "Note", path: "note", icon: note, description: "A pink note held by a red binder clip." },
      { label: "Image", path: "image", icon: image, description: "Two purple tarot cards, one with a crescent moon and one with an eye." },
      { label: "Panel", path: "panel", icon: panel, description: "A mobile phone on a purple background with a speech bubble." },
    ],
  },
]
