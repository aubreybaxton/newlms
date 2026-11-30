import { useEffect, useMemo, useState } from 'react'
import { Download, Plus, UsersRound, X } from 'lucide-react'
import { Button, Card, Checkbox, Chip, Input, Label, ListBox, Modal, Select, Spinner, Table } from '@heroui/react'
import { useOutletContext } from 'react-router-dom'
import { useAdminStore } from '../store/useAdminStore'
import { downloadCsv } from '../utility/csv'
import courseCatalog from '../utility/course'
import { getStudentCourses } from '../utility/studentCourses'

const blankForm = { name: '', email: '', password: '', contact: '', role: 'student', id: '', gender: '', courses: [], batch: '' }
const userRoles = ['student', 'teacher', 'admin', 'superadmin']
const roleLabels = {
  student: 'Student',
  teacher: 'Teacher',
  admin: 'Administrator',
  superadmin: 'Super administrator',
}

function Users() {
  const { user: currentUser } = useOutletContext()
  const users = useAdminStore((state) => state.users)
  const fetchUsers = useAdminStore((state) => state.fetchUsers)
  const saveUser = useAdminStore((state) => state.saveUser)
  const deleteUser = useAdminStore((state) => state.deleteUser)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [form, setForm] = useState(blankForm)
  const [editingUser, setEditingUser] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchUsers()
      .then(() => {
        if (active) setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchUsers])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return users.filter((item) => {
      if (roleFilter !== 'all' && item.role !== roleFilter) return false
      return !term || [
        item.name,
        item.email,
        roleLabels[item.role],
        ...getStudentCourses(item.cours),
        item.batch,
      ].some((value) => value?.toLowerCase().includes(term))
    })
  }, [roleFilter, search, users])

  function openCreateForm() {
    setEditingUser(null)
    setForm(blankForm)
    setError('')
    setIsModalOpen(true)
  }

  function openEditForm(target) {
    setEditingUser(target)
    setForm({
      name: target.name ?? '',
      email: target.email ?? '',
      password: '',
      contact: target.contact ?? '',
      role: target.role,
      id: '',
      gender: target.gender ?? '',
      courses: getStudentCourses(target.cours),
      batch: target.batch ?? '',
    })
    setError('')
    setIsModalOpen(true)
  }

  function canManage(target) {
    return target.role !== 'superadmin'
      && String(target._id) !== String(currentUser?.id)
      && (target.role !== 'admin' || currentUser?.role === 'superadmin')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.role === 'student' && form.courses.length === 0) {
      setError('Select at least one course for this student.')
      return
    }
    setIsSaving(true)
    setError('')
    const payload = { ...form }
    if (editingUser) {
      delete payload.password
      delete payload.role
      delete payload.id
    }

    try {
      await saveUser(editingUser?._id, payload)
      setIsModalOpen(false)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(target) {
    if (!window.confirm(`Remove ${target.name || roleLabels[target.role]} from the user directory?`)) return
    setError('')
    try {
      await deleteUser(target._id)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function exportUsers() {
    const rows = [
      ['Name', 'Email', 'Role', 'Contact', 'Courses', 'Batch'],
      ...filteredUsers.map((item) => [
        item.name, item.email, roleLabels[item.role], item.contact, getStudentCourses(item.cours).join('; '), item.batch,
      ]),
    ]
    downloadCsv('newlms-users.csv', rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">PEOPLE</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">Users</h1><p className="mt-2 text-sm text-slate-600">Manage accounts and roles across your learning workspace.</p></div>
        <Button type="button" onPress={openCreateForm}><Plus size={17} /> Add user</Button>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><UsersRound size={19} /></span><div><h2 className="font-semibold text-slate-900">User directory</h2><p className="mt-1 text-xs text-slate-500">{users.length} accounts</p></div></div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select value={roleFilter} onChange={(value) => setRoleFilter(value ?? 'all')}>
                <Label className="sr-only">Filter users by role</Label>
                <Select.Trigger className="min-w-40"><Select.Value /><Select.Indicator /></Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="all" textValue="All roles">All roles<ListBox.ItemIndicator /></ListBox.Item>
                    {userRoles.map((role) => <ListBox.Item key={role} id={role} textValue={roleLabels[role]}>{roleLabels[role]}<ListBox.ItemIndicator /></ListBox.Item>)}
                  </ListBox>
                </Select.Popover>
              </Select>
              <Input aria-label="Search users" placeholder="Search users…" value={search} onChange={(event) => setSearch(event.target.value)} />
              <Button variant="secondary" onPress={exportUsers} isDisabled={!filteredUsers.length}><Download size={16} /><span>Export</span></Button>
            </div>
          </div>

          {error && !isModalOpen && <Chip className="mb-4 whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
          {isLoading ? <div className="grid min-h-40 place-items-center gap-3 text-sm text-slate-500" role="status"><Spinner color="accent" /> Loading users…</div> : (
            filteredUsers.length === 0 ? (
              <div className="grid min-h-40 place-items-center text-center text-sm text-slate-500">{search || roleFilter !== 'all' ? 'No users match these filters.' : 'No users yet. Add your first account to get started.'}</div>
            ) : (
              <Table>
                <Table.ScrollContainer className="w-full overflow-x-auto">
                  <Table.Content aria-label="User directory" className="min-w-[780px]">
                    <Table.Header>
                      <Table.Column isRowHeader>User</Table.Column>
                      <Table.Column>Role</Table.Column>
                      <Table.Column>Courses</Table.Column>
                      <Table.Column>Batch</Table.Column>
                      <Table.Column>Contact</Table.Column>
                      <Table.Column>Actions</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {filteredUsers.map((item) => (
                        <Table.Row key={item._id} id={item._id}>
                          <Table.Cell><div className="flex min-w-44 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{(item.name || roleLabels[item.role])?.slice(0, 1)?.toUpperCase()}</span><div className="min-w-0"><strong className="block truncate text-sm font-medium text-slate-800">{item.name || roleLabels[item.role]}</strong><span className="block truncate text-xs text-slate-500">{item.email || 'No email address'}</span></div></div></Table.Cell>
                          <Table.Cell><Chip className="capitalize" variant="soft">{roleLabels[item.role] ?? 'Unknown'}</Chip></Table.Cell>
                          <Table.Cell>{item.role === 'student' ? getStudentCourses(item.cours).join(', ') || <span className="text-slate-400">Not assigned</span> : '—'}</Table.Cell>
                          <Table.Cell>{item.role === 'student' ? item.batch || <span className="text-slate-400">Not assigned</span> : '—'}</Table.Cell>
                          <Table.Cell>{item.contact || '—'}</Table.Cell>
                          <Table.Cell>
                            {canManage(item) ? <div className="flex items-center gap-1"><Button size="sm" variant="tertiary" onPress={() => openEditForm(item)}>Edit</Button><Button size="sm" variant="danger-soft" onPress={() => handleDelete(item)}>Remove</Button></div> : <Chip size="sm" variant="soft">Protected</Chip>}
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            )
          )}
        </Card.Content>
      </Card>

      <Modal>
        <Modal.Backdrop
          variant="blur"
          isOpen={isModalOpen}
          isDismissable={!isSaving}
          onOpenChange={(isOpen) => { if (!isSaving) setIsModalOpen(isOpen) }}
        >
          <Modal.Container size="lg" scroll="inside" className="w-full max-w-2xl">
            <Modal.Dialog aria-labelledby="user-form-title" className="max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <form className="grid gap-5 p-5 sm:p-7" onSubmit={handleSubmit}>
                <Modal.Header className="flex items-start justify-between gap-4 p-0">
                  <div><Modal.Heading id="user-form-title" className="text-xl font-semibold text-slate-900">{editingUser ? 'Edit user' : 'Add a user'}</Modal.Heading><p className="mt-1 text-sm text-slate-500">Enter account details and choose the appropriate role.</p></div>
                  <Button isIconOnly size="sm" variant="tertiary" aria-label="Close dialog" onPress={() => setIsModalOpen(false)} isDisabled={isSaving}><X size={18} /></Button>
                </Modal.Header>
                <Modal.Body className="grid gap-4 p-0 sm:grid-cols-2">
                  <div className="grid gap-2"><Label htmlFor="user-name">Full name</Label><Input id="user-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
                  <Select value={form.role} onChange={(role) => setForm({ ...form, role: role ?? 'student' })} isDisabled={Boolean(editingUser)}>
                    <Label>Role</Label><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                    <Select.Popover><ListBox>{(currentUser?.role === 'superadmin' ? userRoles : userRoles.slice(0, 2)).map((role) => <ListBox.Item key={role} id={role} textValue={roleLabels[role]}>{roleLabels[role]}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox></Select.Popover>
                  </Select>
                  <div className="grid gap-2"><Label htmlFor="user-email">Email address</Label><Input id="user-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required={form.role !== 'superadmin'} /></div>
                  {!editingUser && form.role === 'superadmin' && <div className="grid gap-2"><Label htmlFor="user-superadmin-id">Sign-in ID</Label><Input id="user-superadmin-id" value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} required /></div>}
                  {!editingUser && <div className="grid gap-2"><Label htmlFor="user-password">Temporary password</Label><Input id="user-password" type="password" minLength={form.role === 'superadmin' ? 12 : 8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><span className="text-xs text-slate-500">At least {form.role === 'superadmin' ? 12 : 8} characters.</span></div>}
                  <div className="grid gap-2"><Label htmlFor="user-contact">Contact number</Label><Input id="user-contact" inputMode="numeric" value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} /></div>
                  {form.role === 'student' && <>
                    <fieldset className="grid gap-2 sm:col-span-2">
                      <legend className="mb-2 text-sm font-medium text-slate-700">Assign courses</legend>
                      <p className="text-xs text-slate-500">Select one or more courses from the catalog.</p>
                      <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                        {[...new Set([
                          ...form.courses.filter((selected) => !courseCatalog.some((course) => course.courseName === selected)),
                          ...courseCatalog.map((course) => course.courseName),
                        ])].map((courseName) => (
                          <Checkbox
                            key={courseName}
                            isSelected={form.courses.includes(courseName)}
                            onChange={(isSelected) => setForm((current) => ({
                              ...current,
                              courses: isSelected
                                ? [...current.courses, courseName]
                                : current.courses.filter((item) => item !== courseName),
                            }))}
                          >
                            <Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>{courseName}</Checkbox.Content>
                          </Checkbox>
                        ))}
                      </div>
                      <span className="text-xs text-slate-500">{form.courses.length} selected</span>
                    </fieldset>
                    <div className="grid gap-2"><Label htmlFor="user-batch">Batch</Label><Input id="user-batch" value={form.batch} onChange={(event) => setForm({ ...form, batch: event.target.value })} /></div>
                    <Select className="min-w-0" placeholder="Prefer not to say" value={form.gender || null} onChange={(gender) => setForm((current) => ({ ...current, gender: gender ?? '' }))}>
                      <Label>Gender</Label><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                      <Select.Popover><ListBox>{['Female', 'Male', 'Non-binary'].map((gender) => <ListBox.Item key={gender} id={gender} textValue={gender}>{gender}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox></Select.Popover>
                    </Select>
                  </>}
                  {error && <Chip className="whitespace-normal sm:col-span-2" color="danger" variant="soft" role="alert">{error}</Chip>}
                </Modal.Body>
                <Modal.Footer className="flex justify-end gap-2 p-0">
                  <Button type="button" variant="secondary" onPress={() => setIsModalOpen(false)} isDisabled={isSaving}>Cancel</Button>
                  <Button type="submit" isPending={isSaving}>{isSaving ? 'Saving…' : editingUser ? 'Save changes' : 'Add user'}</Button>
                </Modal.Footer>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}

export default Users
