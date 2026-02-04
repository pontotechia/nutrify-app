import { ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { getPatient } from '@/app/patients/actions';
import type { Patient } from '@/types/database';
import PatientDetailClient from './client';

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const result = await getPatient(id);

    if (!result.success) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-4xl mx-auto">
                    <Link
                        href="/patients"
                        className="inline-flex items-center gap-2 text-primary hover:underline mb-6"
                    >
                        <ArrowLeft size={18} />
                        Voltar
                    </Link>
                    <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex gap-4">
                        <AlertCircle className="text-red-500 flex-shrink-0" size={24} />
                        <div>
                            <h3 className="font-semibold text-red-900">Erro ao carregar</h3>
                            <p className="text-red-700 text-sm mt-1">{result.error || 'Paciente não encontrado'}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const patient = result.data;

    return (
        <div className="min-h-screen bg-transparent">
            {/* Full width container, no margins */}
            <PatientDetailClient patient={patient} />
        </div>
    );
}
