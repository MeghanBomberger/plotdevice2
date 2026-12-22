import { useState } from 'react'
import { signOut } from '../../api/auth'
import cheeseburger from '../../assets/cheeseburger.svg'
import close from '../../assets/cancel (2).svg'
import './AccountMenu.css'

export default function AccountMenu() {
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    setMenuOpen(false)
  }

  return (
    <div className="account-menu">
      <button
        className="account-menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="account-menu"
        aria-label="Open account menu"
        title="Account menu"
        onClick={() => setMenuOpen(open => !open)}
      >
        <img
          className="account-menu-icon account-menu-icon--hamburger"
          src={cheeseburger}
          alt=""
        />
        <img
          className="account-menu-icon account-menu-icon--close"
          src={close}
          alt=""
        />
      </button>
      <div
        id="account-menu"
        className={`account-menu-dropdown${menuOpen ? " account-menu-dropdown--open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <button>
          Settings
        </button>
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => void handleSignOut()}
        >
          Sign out
        </button>
      </div>
    </div>
  )
}