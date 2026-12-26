import { Link, useLocation, useNavigate } from "react-router-dom"
import AccountMenu from "./AccountMenu"
import typewriter from "../../assets/typewriter.svg"
import notebook from "../../assets/016-notebook.svg"
import fountainPen from "../../assets/fountain-pen-close-up.svg"
import readingBook from "../../assets/reading-book.png"
import readingBookActive from "../../assets/reading-book (3).png"
import "./Header.css"

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const writingDeskActive = location.pathname === "/writing-desk"
  const libraryActive = location.pathname === "/library"

  return (
    <header className="paper-header">
      <Link className="brand-home" to="/" aria-label="PlotDevice dashboard">
        <div className="brand-icon">
          <img src={typewriter} alt="" />
        </div>
        <div className="brand-text">
          <span className="brand-title">PlotDevice</span>
          <span className="brand-sub">What should we write?</span>
        </div>
      </Link>
      <button
        className={`header-writing-desk-button${writingDeskActive ? " header-writing-desk-button--active" : ""}`}
        type="button"
        onClick={() => navigate("/writing-desk")}
        aria-label="Writing desk"
      >
        <img className="header-writing-desk-icon header-writing-desk-icon--default" src={notebook} alt="" />
        <img className="header-writing-desk-icon header-writing-desk-icon--active" src={fountainPen} alt="" />
      </button>
      <button
        className={`header-library-button${libraryActive ? " header-library-button--active" : ""}`}
        type="button"
        onClick={() => navigate("/library")}
        aria-label="Library"
      >
        <img className="header-library-icon header-library-icon--default" src={readingBook} alt="" />
        <img className="header-library-icon header-library-icon--active" src={readingBookActive} alt="" />
      </button>
      <AccountMenu />
    </header>
  )
}
