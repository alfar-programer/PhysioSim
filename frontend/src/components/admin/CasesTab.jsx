import React, { useEffect, useState, useCallback } from 'react'

export default function CasesTab({ auth }) {
  const [cases, setCases] = useState([])
  const [selectedCaseId, setSelectedCaseId] = useState(null)
  const [_selectedCase, setSelectedCase] = useState(null)
  const [steps, setSteps] = useState([])
  const [_loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    title: '',
    specialty: 'Physical Therapy',
    category: 'Knee',
    difficulty: 'Intermediate',
    isLocked: false,
    prerequisiteCaseId: '',
    brief: '',
    thumbnailUrl: '',
    duration: 10,
  })

  const loadCases = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:4000/api/admin/cases', {
        headers: { Authorization: `Bearer ${auth.token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to load cases')
      setCases(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [auth.token])

  useEffect(() => {
    loadCases()
  }, [loadCases])

  const selectCase = async (c) => {
    setSelectedCaseId(c.id)
    setSelectedCase(c)
    setForm({
      title: c.title || '',
      specialty: c.specialty || 'Physical Therapy',
      category: c.category || 'Knee',
      difficulty: c.difficulty || 'Intermediate',
      isLocked: !!c.isLocked,
      prerequisiteCaseId: c.prerequisiteCaseId || '',
      brief: c.metadata?.brief || '',
      thumbnailUrl: c.thumbnailUrl || '',
      duration: c.duration || 10,
    })
    // Load steps
    try {
      const res = await fetch(`http://localhost:4000/api/admin/cases/${c.id}/steps`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setSteps(data)
      }
    } catch (e) {
      console.error('Failed to load steps', e)
    }
  }

  const handleSave = async () => {
    setError(null)
    try {
      const payload = {
        title: form.title,
        specialty: form.specialty,
        category: form.category,
        difficulty: form.difficulty,
        isLocked: form.isLocked,
        prerequisiteCaseId: form.prerequisiteCaseId || null,
        metadata: { brief: form.brief },
        thumbnailUrl: form.thumbnailUrl || null,
        duration: form.duration || 10,
      }
      const url = selectedCaseId
        ? `http://localhost:4000/api/admin/cases/${selectedCaseId}`
        : `http://localhost:4000/api/admin/cases`
      const method = selectedCaseId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        const errorMsg = data.message || 'Failed to save case'
        throw new Error(errorMsg)
      }
      await loadCases()
      if (!selectedCaseId && data.id) {
        selectCase({ ...payload, id: data.id })
      }
    } catch (e) {
      setError(e.message)
      console.error('Save error:', e)
      alert('Error saving case: ' + e.message)
    }
  }

  const handleNew = () => {
    setSelectedCaseId(null)
    setSelectedCase(null)
    setSteps([])
    setForm({
      title: '',
      specialty: 'Physical Therapy',
      category: 'Knee',
      difficulty: 'Intermediate',
      isLocked: false,
      prerequisiteCaseId: '',
      brief: '',
      thumbnailUrl: '',
      duration: 10,
    })
  }

  const handleDelete = async () => {
    if (!selectedCaseId) return
    if (!window.confirm('Are you sure you want to delete this case? This action cannot be undone.')) return

    try {
      const res = await fetch(`http://localhost:4000/api/admin/cases/${selectedCaseId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${auth.token}` },
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || 'Failed to delete case')
      }

      handleNew()
      loadCases()
    } catch (e) {
      console.error('Delete error:', e)
      alert('Error deleting case: ' + e.message)
    }
  }

  return (
    <div className="admin-cases">
      {error && <div className="error-text" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="admin-layout">
        <div className="card">
          <div className="section-title">Cases</div>
          <button className="btn-primary" onClick={handleNew} style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
            + New Case
          </button>
          <div className="admin-list">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`admin-item ${selectedCaseId === c.id ? 'active' : ''}`}
                onClick={() => selectCase(c)}
              >
                <strong>{c.title}</strong>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {c.category || '—'} • {c.difficulty || '—'} {c.isLocked ? ' • Locked' : ''}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-title">{selectedCaseId ? 'Edit Case' : 'New Case'}</div>
          <div className="form-grid" style={{ marginTop: '0.6rem' }}>
            <label>
              Title *
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Case title"
              />
            </label>
            <label>
              Category *
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Knee">Knee</option>
                <option value="Back">Back</option>
                <option value="Shoulder">Shoulder</option>
                <option value="Hip">Hip</option>
                <option value="Ankle">Ankle</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              Specialty
              <input
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              />
            </label>
            <label>
              Difficulty
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
            <label>
              Prerequisite Case ID
              <input
                type="number"
                value={form.prerequisiteCaseId}
                onChange={(e) => setForm({ ...form, prerequisiteCaseId: e.target.value })}
                placeholder="Case ID that must be completed first"
              />
            </label>
            <label>
              Locked
              <select
                value={form.isLocked ? 'yes' : 'no'}
                onChange={(e) => setForm({ ...form, isLocked: e.target.value === 'yes' })}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Brief Description
              <textarea
                rows={3}
                value={form.brief}
                onChange={(e) => setForm({ ...form, brief: e.target.value })}
                placeholder="Brief description shown in case list"
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Thumbnail Image
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file) {
                      if (file.size > 2 * 1024 * 1024) {
                        alert('Image is too large. Please use an image smaller than 2MB or use an image URL instead.')
                        return
                      }
                      const reader = new FileReader()
                      reader.onloadend = () => {
                        const result = reader.result
                        if (result && result.length > 500000) {
                          const img = new Image()
                          img.onload = () => {
                            const canvas = document.createElement('canvas')
                            const maxWidth = 800
                            const maxHeight = 600
                            let width = img.width
                            let height = img.height

                            if (width > height) {
                              if (width > maxWidth) {
                                height = (height * maxWidth) / width
                                width = maxWidth
                              }
                            } else {
                              if (height > maxHeight) {
                                width = (width * maxHeight) / height
                                height = maxHeight
                              }
                            }

                            canvas.width = width
                            canvas.height = height
                            const ctx = canvas.getContext('2d')
                            ctx.drawImage(img, 0, 0, width, height)
                            const compressed = canvas.toDataURL('image/jpeg', 0.7)
                            setForm({ ...form, thumbnailUrl: compressed })
                          }
                          img.src = result
                        } else {
                          setForm({ ...form, thumbnailUrl: result })
                        }
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  style={{ flex: 1 }}
                />
                {form.thumbnailUrl && (
                  <img src={form.thumbnailUrl} alt="Thumbnail preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '0.5rem' }} />
                )}
              </div>
              <input
                value={form.thumbnailUrl}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                placeholder="Or paste image URL..."
                style={{ marginTop: '0.5rem' }}
              />
            </label>
            <label>
              Duration (minutes)
              <input
                type="number"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 10 })}
                min="1"
              />
            </label>
          </div>
          <div className="form-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="btn-primary" onClick={handleSave}>
              {selectedCaseId ? 'Update Case' : 'Create Case'}
            </button>
            {selectedCaseId && (
              <button
                className="btn-danger"
                onClick={handleDelete}
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.25rem',
                  cursor: 'pointer'
                }}
              >
                Delete Case
              </button>
            )}
          </div>

          {selectedCaseId && (
            <div style={{ marginTop: '2rem', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
              <div className="section-title">Case Steps</div>
              <p className="section-description" style={{ marginBottom: '1rem' }}>
                Manage steps for this case. Steps define the flow: Patient Info → Questions → Investigations → Diagnosis
              </p>
              <CaseStepsManager caseId={selectedCaseId} steps={steps} auth={auth} onUpdate={loadCases} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CaseStepsManager({ caseId, steps: initialSteps, auth, onUpdate }) {
  const [editingStepId, setEditingStepId] = useState(null)
  const [showStepForm, setShowStepForm] = useState(false)
  const [steps, setSteps] = useState(initialSteps)

  useEffect(() => {
    setSteps(initialSteps)
  }, [initialSteps])

  const reloadSteps = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/admin/cases/${caseId}/steps`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setSteps(data)
      }
    } catch (e) {
      console.error('Failed to reload steps', e)
    }
  }

  return (
    <div>
      {steps.length === 0 && !showStepForm && (
        <div style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
          No steps yet. Add the first step to begin building this case.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {steps.map((step) => (
          <div key={step.id}>
            {editingStepId === step.id ? (
              <StepEditor
                caseId={caseId}
                stepId={step.id}
                stepIndex={step.stepIndex}
                auth={auth}
                onClose={() => setEditingStepId(null)}
                onSave={async () => {
                  setEditingStepId(null)
                  await reloadSteps()
                  onUpdate()
                }}
              />
            ) : (
              <div className="step-preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>Step {step.stepIndex + 1}: {step.type}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.25rem' }}>
                      {step.question || 'No question'}
                    </div>
                  </div>
                  <button className="btn-secondary" onClick={() => {
                    setEditingStepId(step.id)
                    setShowStepForm(false)
                  }}>
                    Edit
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {showStepForm ? (
          <StepEditor
            caseId={caseId}
            stepIndex={steps.length}
            auth={auth}
            onClose={() => setShowStepForm(false)}
            onSave={async () => {
              setShowStepForm(false)
              await reloadSteps()
              onUpdate()
            }}
          />
        ) : (
          <button className="btn-secondary" onClick={() => {
            setShowStepForm(true)
            setEditingStepId(null)
          }} style={{ alignSelf: 'flex-start' }}>
            + Add Step
          </button>
        )}
      </div>
    </div>
  )
}

function StepEditor({ caseId, stepId, stepIndex, auth, onClose, onSave }) {
  const [form, setForm] = useState({
    stepIndex: stepIndex || 0,
    type: 'info',
    content: { patientName: '', age: '', gender: '', description: '', chiefComplaint: '', imageUrl: '', title: '', questions: [] },
    question: '',
    explanationOnFail: '',
    maxScore: 0,
    options: [],
    investigations: [],
    xrays: [],
  })
  const [loading, setLoading] = useState(!!stepId)

  useEffect(() => {
    if (stepId) {
      fetch(`http://localhost:4000/api/admin/cases/${caseId}/steps`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          const step = data.find((s) => s.id === stepId)
          if (step) {
            console.log('Loading step for editing:', {
              stepId,
              type: step.type,
              investigationsCount: step.investigations?.length || 0,
              xraysCount: step.xrays?.length || 0,
              xraysWithImages: step.xrays?.filter(x => x.imageUrl).length || 0
            })
            setForm({
              stepIndex: step.stepIndex,
              type: step.type,
              content: step.content || { patientName: '', age: '', gender: '', description: '', chiefComplaint: '', imageUrl: '' },
              question: step.question || '',
              explanationOnFail: step.explanationOnFail || '',
              maxScore: step.maxScore || 0,
              options: step.options || [],
              investigations: step.investigations || [],
              xrays: (step.xrays || []).map(x => ({
                id: x.id,
                icon: x.icon || '',
                label: x.label || '',
                imageUrl: x.imageUrl || ''
              })),
            })
          }
          setLoading(false)
        })
        .catch(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [stepId, caseId, auth.token])

  if (loading) return <div className="step-editor-inline"><div className="step-editor-content">Loading...</div></div>

  const handleSave = async () => {
    try {
      // Filter out empty xrays (no label and no imageUrl)
      const validXrays = (form.xrays || []).filter(x =>
        (x.label && x.label.trim() !== '') || (x.imageUrl && x.imageUrl.trim() !== '')
      )

      // Ensure investigations and xrays are arrays
      const payload = {
        ...form,
        investigations: form.investigations || [],
        xrays: validXrays,
      }

      // Log payload size for debugging
      const payloadStr = JSON.stringify(payload)
      const payloadSize = new Blob([payloadStr]).size
      console.log('Saving step:', {
        stepId,
        type: form.type,
        investigationsCount: payload.investigations.length,
        xraysCount: payload.xrays.length,
        payloadSize: `${(payloadSize / 1024).toFixed(2)} KB`,
        investigations: payload.investigations.map(inv => ({ groupLabel: inv.groupLabel, testName: inv.testName })),
        xrays: payload.xrays.map(x => ({
          label: x.label,
          icon: x.icon,
          imageUrl: x.imageUrl ? `${x.imageUrl.substring(0, 50)}...` : 'none',
          imageUrlLength: x.imageUrl ? x.imageUrl.length : 0
        }))
      })

      // Check if payload is too large (over 10MB)
      if (payloadSize > 10 * 1024 * 1024) {
        alert('Step data is too large. Please reduce image sizes or use image URLs instead of uploading files.')
        return
      }

      const url = stepId
        ? `http://localhost:4000/api/admin/steps/${stepId}`
        : `http://localhost:4000/api/admin/cases/${caseId}/steps`
      const method = stepId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: payloadStr,
      })

      // Check if response is JSON
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text()
        console.error('Non-JSON response:', text.substring(0, 200))
        throw new Error('Server returned an error. Check console for details.')
      }

      const data = await res.json()
      if (!res.ok) {
        const errorMsg = data.message || 'Failed to save step'
        throw new Error(errorMsg)
      }
      console.log('Step saved successfully')
      onSave()
    } catch (e) {
      alert('Error saving step: ' + e.message)
      console.error('Step save error:', e, e.stack)
    }
  }

  return (
    <div className="step-editor-inline">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0 }}>{stepId ? 'Edit Step' : 'New Step'}</h3>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#6b7280'
          }}
        >
          &times;
        </button>
      </div>

      <label>
        Step Type
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="info">Patient Information</option>
          <option value="history">History of Pain (Questions & Answers)</option>
          <option value="mcq">Multiple Choice Question</option>
          <option value="investigation">Investigations & Imaging</option>
        </select>
      </label>
      {form.type === 'info' && (
        <>
          <label>Patient Name <input value={form.content.patientName} onChange={(e) => setForm({ ...form, content: { ...form.content, patientName: e.target.value } })} /></label>
          <label>Age <input type="number" value={form.content.age} onChange={(e) => setForm({ ...form, content: { ...form.content, age: e.target.value } })} /></label>
          <label>Gender <input value={form.content.gender} onChange={(e) => setForm({ ...form, content: { ...form.content, gender: e.target.value } })} /></label>
          <label>Description <textarea rows={3} value={form.content.description} onChange={(e) => setForm({ ...form, content: { ...form.content, description: e.target.value } })} /></label>
          <label>Chief Complaint (Arabic) <textarea rows={2} value={form.content.chiefComplaint} onChange={(e) => setForm({ ...form, content: { ...form.content, chiefComplaint: e.target.value } })} /></label>
          <label>
            Patient Image
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (file) {
                    // Check file size (limit to 2MB)
                    if (file.size > 2 * 1024 * 1024) {
                      alert('Image is too large. Please use an image smaller than 2MB or use an image URL instead.')
                      return
                    }
                    const reader = new FileReader()
                    reader.onloadend = () => {
                      // Compress image if it's a base64 string
                      const result = reader.result
                      if (result && result.length > 500000) {
                        // Try to compress by reducing quality
                        const img = new Image()
                        img.onload = () => {
                          const canvas = document.createElement('canvas')
                          const maxWidth = 800
                          const maxHeight = 600
                          let width = img.width
                          let height = img.height

                          if (width > height) {
                            if (width > maxWidth) {
                              height = (height * maxWidth) / width
                              width = maxWidth
                            }
                          } else {
                            if (height > maxHeight) {
                              width = (width * maxHeight) / height
                              height = maxHeight
                            }
                          }

                          canvas.width = width
                          canvas.height = height
                          const ctx = canvas.getContext('2d')
                          ctx.drawImage(img, 0, 0, width, height)
                          const compressed = canvas.toDataURL('image/jpeg', 0.7)
                          setForm({ ...form, content: { ...form.content, imageUrl: compressed } })
                        }
                        img.src = result
                      } else {
                        setForm({ ...form, content: { ...form.content, imageUrl: result } })
                      }
                    }
                    reader.readAsDataURL(file)
                  }
                }}
                style={{ flex: 1 }}
              />
              {form.content.imageUrl && (
                <img src={form.content.imageUrl} alt="Preview" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.25rem' }} />
              )}
            </div>
            <input
              value={form.content.imageUrl}
              onChange={(e) => setForm({ ...form, content: { ...form.content, imageUrl: e.target.value } })}
              placeholder="Or paste image URL..."
              style={{ marginTop: '0.5rem' }}
            />
          </label>
        </>
      )}
      {form.type === 'history' && (
        <>
          <label>
            Title
            <input value={form.content.title || ''} onChange={(e) => setForm({ ...form, content: { ...form.content, title: e.target.value } })} placeholder="History of Pain" />
          </label>
          <label>
            Description
            <textarea rows={2} value={form.content.description || ''} onChange={(e) => setForm({ ...form, content: { ...form.content, description: e.target.value } })} placeholder="Questions you should ask and patient answers" />
          </label>
          <div>
            <strong>Questions & Answers:</strong>
            {(form.content.questions || []).map((q, idx) => (
              <div key={idx} style={{ marginTop: '0.75rem', padding: '0.75rem', background: '#f9fafb', borderRadius: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input
                    value={q.icon || ''}
                    onChange={(e) => {
                      const newQs = [...(form.content.questions || [])]
                      newQs[idx].icon = e.target.value
                      setForm({ ...form, content: { ...form.content, questions: newQs } })
                    }}
                    placeholder="Icon (emoji)"
                    style={{ width: '60px' }}
                  />
                  <input
                    value={q.question || ''}
                    onChange={(e) => {
                      const newQs = [...(form.content.questions || [])]
                      newQs[idx].question = e.target.value
                      setForm({ ...form, content: { ...form.content, questions: newQs } })
                    }}
                    placeholder="Question text"
                    style={{ flex: 1 }}
                  />
                </div>
                <textarea
                  value={q.answer || ''}
                  onChange={(e) => {
                    const newQs = [...(form.content.questions || [])]
                    newQs[idx].answer = e.target.value
                    setForm({ ...form, content: { ...form.content, questions: newQs } })
                  }}
                  placeholder="Patient answer"
                  rows={2}
                  style={{ width: '100%' }}
                />
              </div>
            ))}
            <button
              className="btn-secondary"
              onClick={() => {
                const newQs = [...(form.content.questions || []), { icon: '', question: '', answer: '' }]
                setForm({ ...form, content: { ...form.content, questions: newQs } })
              }}
              style={{ marginTop: '0.5rem' }}
            >
              + Add Question
            </button>
          </div>
        </>
      )}
      {form.type === 'mcq' && (
        <>
          <label>Question <textarea rows={2} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></label>
          <label>Explanation on Fail <textarea rows={2} value={form.explanationOnFail} onChange={(e) => setForm({ ...form, explanationOnFail: e.target.value })} /></label>
          <label>Max Score <input type="number" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: parseInt(e.target.value) })} /></label>
          <div>
            <strong>Options:</strong>
            {form.options.map((opt, idx) => (
              <div key={idx} style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f9fafb', borderRadius: '0.5rem' }}>
                <input type="checkbox" checked={opt.isCorrect} onChange={(e) => {
                  const newOpts = [...form.options]
                  newOpts[idx].isCorrect = e.target.checked
                  setForm({ ...form, options: newOpts })
                }} /> Correct
                <input value={opt.label} onChange={(e) => {
                  const newOpts = [...form.options]
                  newOpts[idx].label = e.target.value
                  setForm({ ...form, options: newOpts })
                }} placeholder="Option text" style={{ marginLeft: '0.5rem', flex: 1 }} />
                <textarea value={opt.feedback || ''} onChange={(e) => {
                  const newOpts = [...form.options]
                  newOpts[idx].feedback = e.target.value
                  setForm({ ...form, options: newOpts })
                }} placeholder="Feedback when selected" rows={1} style={{ marginTop: '0.25rem', width: '100%' }} />
              </div>
            ))}
            <button className="btn-secondary" onClick={() => setForm({ ...form, options: [...form.options, { label: '', isCorrect: false, feedback: '' }] })} style={{ marginTop: '0.5rem' }}>
              + Add Option
            </button>
          </div>
        </>
      )}
      {form.type === 'investigation' && (
        <>
          <div>
            <strong>Physical Tests:</strong>
            {form.investigations.map((inv, idx) => (
              <div key={idx} style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f9fafb', borderRadius: '0.5rem', position: 'relative' }}>
                <button
                  onClick={() => {
                    setForm(prevForm => ({
                      ...prevForm,
                      investigations: prevForm.investigations.filter((_, i) => i !== idx),
                      xrays: prevForm.xrays || []
                    }))
                  }}
                  style={{
                    position: 'absolute',
                    top: '0.5rem',
                    right: '0.5rem',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    zIndex: 10
                  }}
                  title="Delete test"
                >
                  ✕
                </button>
                <input value={inv.groupLabel || ''} onChange={(e) => {
                  setForm(prevForm => {
                    const newInv = [...prevForm.investigations]
                    newInv[idx] = { ...newInv[idx], groupLabel: e.target.value }
                    return {
                      ...prevForm,
                      investigations: newInv,
                      xrays: prevForm.xrays || []
                    }
                  })
                }} placeholder="Group (e.g., Patellofemoral Tests)" style={{ paddingRight: '2.5rem' }} />
                <input value={inv.testName || ''} onChange={(e) => {
                  setForm(prevForm => {
                    const newInv = [...prevForm.investigations]
                    newInv[idx] = { ...newInv[idx], testName: e.target.value }
                    return {
                      ...prevForm,
                      investigations: newInv,
                      xrays: prevForm.xrays || []
                    }
                  })
                }} placeholder="Test name" style={{ marginTop: '0.25rem' }} />
                <textarea value={inv.description || ''} onChange={(e) => {
                  setForm(prevForm => {
                    const newInv = [...prevForm.investigations]
                    newInv[idx] = { ...newInv[idx], description: e.target.value }
                    return {
                      ...prevForm,
                      investigations: newInv,
                      xrays: prevForm.xrays || []
                    }
                  })
                }} placeholder="Description" rows={2} style={{ marginTop: '0.25rem', width: '100%' }} />
                <input value={inv.result || ''} onChange={(e) => {
                  setForm(prevForm => {
                    const newInv = [...prevForm.investigations]
                    newInv[idx] = { ...newInv[idx], result: e.target.value }
                    return {
                      ...prevForm,
                      investigations: newInv,
                      xrays: prevForm.xrays || []
                    }
                  })
                }} placeholder="Result (Positive/Negative)" style={{ marginTop: '0.25rem' }} />
                <input value={inv.videoUrl || ''} onChange={(e) => {
                  setForm(prevForm => {
                    const newInv = [...prevForm.investigations]
                    newInv[idx] = { ...newInv[idx], videoUrl: e.target.value }
                    return {
                      ...prevForm,
                      investigations: newInv,
                      xrays: prevForm.xrays || []
                    }
                  })
                }} placeholder="Video URL (YouTube or embeddable)" style={{ marginTop: '0.25rem' }} />
                <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>Paste YouTube URL or embeddable video URL</small>
              </div>
            ))}
            <button className="btn-secondary" onClick={() => {
              // Explicitly preserve all form fields
              setForm(prevForm => ({
                stepIndex: prevForm.stepIndex,
                type: prevForm.type,
                content: prevForm.content,
                question: prevForm.question,
                explanationOnFail: prevForm.explanationOnFail,
                maxScore: prevForm.maxScore,
                options: prevForm.options || [],
                investigations: [...(prevForm.investigations || []), { groupLabel: '', testName: '', description: '', result: '', videoUrl: '' }],
                xrays: prevForm.xrays || []
              }))
            }} style={{ marginTop: '0.5rem' }}>
              + Add Test
            </button>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <strong>X-ray Findings:</strong>
            {form.xrays.map((x, idx) => (
              <div key={idx} style={{ marginTop: '0.5rem', padding: '0.75rem', background: '#f9fafb', borderRadius: '0.5rem', position: 'relative' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input value={x.icon || ''} onChange={(e) => {
                    setForm(prevForm => {
                      const newX = [...prevForm.xrays]
                      newX[idx] = { ...newX[idx], icon: e.target.value }
                      return {
                        ...prevForm,
                        investigations: prevForm.investigations || [],
                        xrays: newX
                      }
                    })
                  }} placeholder="Icon (emoji)" style={{ width: '80px' }} />
                  <input value={x.label || ''} onChange={(e) => {
                    setForm(prevForm => {
                      const newX = [...prevForm.xrays]
                      newX[idx] = { ...newX[idx], label: e.target.value }
                      return {
                        ...prevForm,
                        investigations: prevForm.investigations || [],
                        xrays: newX
                      }
                    })
                  }} placeholder="Finding label" style={{ flex: 1, paddingRight: '2.5rem' }} />
                </div>
                <button
                  onClick={() => {
                    setForm(prevForm => ({
                      ...prevForm,
                      investigations: prevForm.investigations || [],
                      xrays: prevForm.xrays.filter((_, i) => i !== idx)
                    }))
                  }}
                  style={{
                    position: 'absolute',
                    top: '0.5rem',
                    right: '0.5rem',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    zIndex: 10
                  }}
                  title="Delete X-ray finding"
                >
                  ✕
                </button>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0]
                      if (file) {
                        if (file.size > 2 * 1024 * 1024) {
                          alert('Image is too large. Please use an image smaller than 2MB or use an image URL instead.')
                          return
                        }
                        const reader = new FileReader()
                        reader.onloadend = () => {
                          const result = reader.result
                          if (result && result.length > 500000) {
                            const img = new Image()
                            img.onload = () => {
                              const canvas = document.createElement('canvas')
                              const maxWidth = 600
                              const maxHeight = 600
                              let width = img.width
                              let height = img.height

                              if (width > height) {
                                if (width > maxWidth) {
                                  height = (height * maxWidth) / width
                                  width = maxWidth
                                }
                              } else {
                                if (height > maxHeight) {
                                  width = (width * maxHeight) / height
                                  height = maxHeight
                                }
                              }

                              canvas.width = width
                              canvas.height = height
                              const ctx = canvas.getContext('2d')
                              ctx.drawImage(img, 0, 0, width, height)
                              const compressed = canvas.toDataURL('image/jpeg', 0.7)
                              setForm(prevForm => {
                                const newX = [...prevForm.xrays]
                                newX[idx] = { ...newX[idx], imageUrl: compressed }
                                return {
                                  ...prevForm,
                                  investigations: prevForm.investigations || [],
                                  xrays: newX
                                }
                              })
                            }
                            img.src = result
                          } else {
                            setForm(prevForm => {
                              const newX = [...prevForm.xrays]
                              newX[idx] = { ...newX[idx], imageUrl: result }
                              return {
                                ...prevForm,
                                investigations: prevForm.investigations || [],
                                xrays: newX
                              }
                            })
                          }
                        }
                        reader.readAsDataURL(file)
                      }
                    }}
                    style={{ flex: 1 }}
                  />
                  {x.imageUrl && (
                    <img src={x.imageUrl} alt="Preview" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.25rem' }} />
                  )}
                </div>
                <input
                  value={x.imageUrl || ''}
                  onChange={(e) => {
                    setForm(prevForm => {
                      const newX = [...prevForm.xrays]
                      newX[idx] = { ...newX[idx], imageUrl: e.target.value }
                      return {
                        ...prevForm,
                        investigations: prevForm.investigations || [],
                        xrays: newX
                      }
                    })
                  }}
                  placeholder="Or paste image URL..."
                  style={{ marginTop: '0.5rem', width: '100%' }}
                />
              </div>
            ))}
            <button className="btn-secondary" onClick={() => {
              // Explicitly preserve all form fields
              setForm(prevForm => ({
                stepIndex: prevForm.stepIndex,
                type: prevForm.type,
                content: prevForm.content,
                question: prevForm.question,
                explanationOnFail: prevForm.explanationOnFail,
                maxScore: prevForm.maxScore,
                options: prevForm.options || [],
                investigations: prevForm.investigations || [],
                xrays: [...(prevForm.xrays || []), { icon: '', label: '', imageUrl: '' }]
              }))
            }} style={{ marginTop: '0.5rem' }}>
              + Add X-ray Finding
            </button>
          </div>
        </>
      )}
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
        <button className="btn-primary" onClick={handleSave}>Save Step</button>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}
