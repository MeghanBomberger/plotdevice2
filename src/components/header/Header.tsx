import { Link, useLocation, useNavigate } from "react-router-dom"
import AccountMenu from "./AccountMenu"
import typewriter from "../../assets/typewriter.svg"
import readingBook from "../../assets/reading-book.png"
import readingBookActive from "../../assets/reading-book (3).png"
import "./Header.css"

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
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
