import { Outlet } from 'react-router-dom'
import Header from './components/header/Header'
import './App.css'

export default function App() {
  return (
    <div className="shell">
      <div className="paper">
        <Header />
        <main className="paper-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
