import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../utils/supabase'
import { useAuth } from './useAuth'

export function useApplications({ scope = 'mine', status = null } = {}) {
  const { user, isAdmin } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchApplications = useCallback(async () => {
    if (!supabase || !user) {
      setApplications([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    let query = supabase
      .from('applications')
      .select('*')
      .order('submitted_at', { ascending: false })

    if (scope === 'mine') {
      query = query.eq('user_id', user.id)
    } else if (scope === 'all' && !isAdmin) {
      // RLS would return empty anyway, but be explicit to avoid confusion
      query = query.eq('user_id', user.id)
    }

    if (status) query = query.eq('status', status)

    const { data, error: err } = await query
    if (err) {
      setError(err.message)
      setApplications([])
    } else {
      setApplications(data || [])
    }
    setLoading(false)
  }, [user, isAdmin, scope, status])

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  async function createApplication(payload) {
    if (!supabase || !user) throw new Error('Not signed in')
    const { data, error: err } = await supabase
      .from('applications')
      .insert({
        user_id: user.id,
        serial: payload.serial,
        card_name: payload.cardName,
        grade: payload.grade,
        year: payload.year,
        grading_company: payload.gradingCompany || null,
        notes: payload.notes || null,
        owner_address: payload.ownerAddress,
        evidence_paths: payload.evidencePaths,
      })
      .select('*')
      .single()

    if (err) throw err
    await fetchApplications()
    return data
  }

  async function getApplication(id) {
    if (!supabase) throw new Error('DB not configured')
    const { data, error: err } = await supabase
      .from('applications')
      .select('*')
      .eq('id', id)
      .single()
    if (err) throw err
    return data
  }

  async function markApproved(id, patch) {
    if (!supabase || !user) throw new Error('Not signed in')
    const { data, error: err } = await supabase
      .from('applications')
      .update({
        status: 'approved',
        cert_id: patch.certId,
        subject_hash: patch.subjectHash,
        tx_hash: patch.txHash,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq('id', id)
      .select('*')
      .single()
    if (err) throw err
    await fetchApplications()
    return data
  }

  async function markRejected(id, reason) {
    if (!supabase || !user) throw new Error('Not signed in')
    const { data, error: err } = await supabase
      .from('applications')
      .update({
        status: 'rejected',
        rejection_reason: reason || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq('id', id)
      .select('*')
      .single()
    if (err) throw err
    await fetchApplications()
    return data
  }

  async function markRevoked(id) {
    if (!supabase || !user) throw new Error('Not signed in')
    const { data, error: err } = await supabase
      .from('applications')
      .update({
        status: 'revoked',
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq('id', id)
      .select('*')
      .single()
    if (err) throw err
    await fetchApplications()
    return data
  }

  return {
    applications,
    loading,
    error,
    refetch: fetchApplications,
    createApplication,
    getApplication,
    markApproved,
    markRejected,
    markRevoked,
  }
}
