import React, { useEffect, useState } from 'react'
import CasesTab from '../components/admin/CasesTab'
import UsersTab from '../components/admin/UsersTab'


function AdminDashboard({ auth }) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="admin-dashboard-layout">
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Admin Dashboard</h2>
        </div>
        <nav className="admin-sidebar-nav">
          <button
            className={`admin-sidebar-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span>📊</span> Overview
          </button>
          <button
            className={`admin-sidebar-item ${activeTab === 'cases' ? 'active' : ''}`}
            onClick={() => setActiveTab('cases')}
          >
            <span>📋</span> Cases
          </button>
          <button
            className={`admin-sidebar-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <span>👥</span> Users
          </button>

        </nav>
      </div>

      <div className="admin-main-content">
        <div className="admin-content-header">
          <h1>
            {activeTab === 'overview' && 'Dashboard Overview'}
            {activeTab === 'cases' && 'Case Management'}
            {activeTab === 'users' && 'User Management'}

          </h1>
        </div>
        <div className="admin-content-body">
          {activeTab === 'overview' && <OverviewTab auth={auth} />}
          {activeTab === 'cases' && <CasesTab auth={auth} />}
          {activeTab === 'users' && <UsersTab auth={auth} />}

        </div>
      </div>
    </div>
  )
}

function OverviewTab({ auth }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:4000/api/admin/overview', {
      headers: { Authorization: `Bearer ${auth.token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setStats(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [auth])

  if (loading) return <div>Loading...</div>
  if (!stats) return <div>Error loading stats</div>

  return (
    <div className="admin-overview">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon">👥</div>
          <div className="stat-card-value">{stats.totalUsers}</div>
          <div className="stat-card-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">📋</div>
          <div className="stat-card-value">{stats.totalCases}</div>
          <div className="stat-card-label">Total Cases</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">✅</div>
          <div className="stat-card-value">{stats.totalCompletions}</div>
          <div className="stat-card-label">Case Completions</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">⭐</div>
          <div className="stat-card-value">{stats.premiumUsers}</div>
          <div className="stat-card-label">Premium Users</div>
        </div>
      </div>
    </div>
  )
}


export default AdminDashboard
