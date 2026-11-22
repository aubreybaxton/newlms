import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

function Dashboard({ user }) {
  return (
    <div className="app-shell">
      <Sidebar user={user} />
      <div className="workspace">
        <Navbar user={user} />
        <main className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Dashboard
