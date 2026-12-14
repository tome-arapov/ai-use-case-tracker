import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

export function useDepartments() {
  const [departments, setDepartments] = useState([])
  useEffect(() => {
    supabase.from('departments').select('id, name').order('name').then(({ data }) => setDepartments(data ?? []))
  }, [])
  return departments
}
