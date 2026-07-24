import { Outlet } from 'react-router-dom'
import AccountMenu from './components/AccountMenu'
import typewriter from './assets/typewriter.svg'
import './App.css'

export default function App() {
  return (
    <div className="shell">
      <div className="paper">

        <header className="paper-header">
          <div className="brand-icon">
            <img src={typewriter} alt="" />
          </div>
          <div className="brand-text">
            <span className="brand-title">PlotDevice</span>
            <span className="brand-sub">What should we write?</span>
          </div>
          <AccountMenu />
        </header>

        <main className="paper-content">
          <Outlet />
        </main>

      </div>
    </div>
  )
}
