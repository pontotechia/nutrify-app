'use server'

import { createClient } from '@/lib/supabase/server'

export interface DashboardStats {
    totalPatients: number
    activePatients: number
    newPatients: number
    pendingPatients: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
    const supabase = createClient()

    // Total Patients
    const { count: total, error: totalError } = await (await supabase)
        .from('patients')
        .select('*', { count: 'exact', head: true })

    if (totalError) {
        console.error('Error fetching total patients:', totalError)
        // Fail gracefully with 0
    }

    // New This Month
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const { count: newPatients, error: newError } = await (await supabase)
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth)

    if (newError) {
        console.error('Error fetching new patients:', newError)
    }

    const safeTotal = total || 0
    const safeNew = newPatients || 0

    return {
        totalPatients: safeTotal,
        activePatients: safeTotal, // MVP: igual ao total por enquanto
        newPatients: safeNew,
        pendingPatients: 0 // Static por enquanto
    }
}
