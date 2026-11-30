import { LogOut,Cog,UserRound } from 'lucide-react'
import { Chip } from '@heroui/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import {Avatar, Dropdown, Label} from "@heroui/react";


function Navbar({ user }) {
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)

  async function handleSignOut() {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const workspace = user?.role === 'student'
    ? 'Student workspace'
    : user?.role === 'teacher'
      ? 'Teacher workspace'
      : 'Admin workspace'

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div><p className="m-0 text-sm font-semibold text-slate-900">{workspace}</p><p className="mt-1 hidden text-xs text-slate-500 sm:block">Your learning community at a glance</p></div>
      <div className="flex items-center gap-3">
        {/* <div className="hidden items-center gap-2.5 sm:flex">
          <span className="grid size-9 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">{user?.name?.slice(0, 1)?.toUpperCase() ?? 'A'}</span>
          <span className="max-w-40 truncate text-xs font-medium text-slate-700">{user?.name ?? 'Account'}</span>
        </div> */}
        <Dropdown>
      <Dropdown.Trigger className="rounded-full">
        <Avatar>
          <Avatar.Image
            alt="Junior Garcia"
            src="https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg"
          />
          <Avatar.Fallback delayMs={600}>JD</Avatar.Fallback>
        </Avatar>
      </Dropdown.Trigger>
      <Dropdown.Popover>
        <div className="px-3 pt-3 pb-1">
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              <Avatar.Image
                alt="Jane"
                src="https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg"
              />
              <Avatar.Fallback delayMs={600}>JD</Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col gap-0">
              <p className="text-sm leading-5 font-medium">{user?.name?.slice(0, 1)?.toUpperCase() ?? 'A'}</p>
              <p className="text-xs leading-none text-muted">{user?.email}</p>
            </div>
          </div>
        </div>
        <Dropdown.Menu>
          <Dropdown.Item id="profile" textValue="Profile">
            <UserRound/>
            <Label>Profile</Label>
          </Dropdown.Item>
          <Dropdown.Item id="settings" textValue="Settings">
            <div className="flex w-full items-center justify-start gap-2">
              <Cog/>
              <Label>Settings</Label>
              
            </div>
          </Dropdown.Item>
          <Dropdown.Item id="logout" textValue="Logout" variant="danger" onPress={handleSignOut}>
            <div className="flex w-full items-center justify-start gap-2">
              
              <LogOut size={22} color='red'/>
              <Label> Log Out</Label>
            </div>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
        
      </div>
      {error && <Chip color="danger" variant="soft" role="status">{error}</Chip>}
    </header>
  )
}

export default Navbar
