import React, { useEffect, useState } from 'react'

export default function UsersTab({ auth }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingUserId, setEditingUserId] = useState(null)
  const [membershipForm, setMembershipForm] = useState({ membershipType: 'free', membershipExpiresAt: '' })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/users', {
        headers: { Authorization: `Bearer ${auth.token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setUsers(Array.isArray(data) ? data : [])
      } else {
        console.error('Failed to load users:', data)
      }
    } catch (e) {
      console.error('Error loading users:', e)
      alert('Failed to load users. Check console for details.')
    } finally {
      setLoading(false)
    }
  }

  const updateMembership = async (userId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/admin/users/${userId}/membership`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(membershipForm),
      })
      if (res.ok) {
        setEditingUserId(null)
        loadUsers()
      }
    } catch (e) {
      alert('Error updating membership')
    }
  }

  if (loading) return <div>Loading users...</div>

  return (
    <div className="admin-users">
      <div className="section-title" style={{ marginBottom: '1rem' }}>All Users</div>
      {users.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
          No users found. Users will appear here once they register.
        </div>
      ) : (
        <div className="users-table">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Role</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Membership</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Cases Completed</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Total Score</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.75rem' }}>{user.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className="badge">{user.role || 'student'}</span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={`badge ${user.membershipType === 'premium' ? 'badge-completed' : ''}`}>
                      {user.membershipType || 'free'}
                    </span>
                    {user.membershipExpiresAt && (
                      <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                        Expires: {new Date(user.membershipExpiresAt).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem' }}>{user.stats?.casesCompleted || 0}</td>
                  <td style={{ padding: '0.75rem' }}>{user.stats?.totalScore || 0}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <button className="btn-secondary" onClick={() => {
                      setEditingUserId(user.id)
                      setMembershipForm({
                        membershipType: user.membershipType || 'free',
                        membershipExpiresAt: user.membershipExpiresAt || '',
                      })
                    }}>
                      Edit Membership
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingUserId && (
        <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: '#f9fafb', borderRadius: '0.75rem', border: '1px solid #e5e7eb' }}>
          <div className="section-title">Edit Membership</div>
          <div className="form-grid" style={{ marginTop: '1rem' }}>
            <label>
              Membership Type
              <select
                value={membershipForm.membershipType}
                onChange={(e) => setMembershipForm({ ...membershipForm, membershipType: e.target.value })}
              >
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
            </label>
            <label>
              Expires At
              <input
                type="date"
                value={membershipForm.membershipExpiresAt}
                onChange={(e) => setMembershipForm({ ...membershipForm, membershipExpiresAt: e.target.value })}
              />
            </label>
          </div>
          <div className="form-actions" style={{ marginTop: '1rem' }}>
            <button className="btn-primary" onClick={() => updateMembership(editingUserId)}>
              Update
            </button>
            <button className="btn-secondary" onClick={() => setEditingUserId(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

