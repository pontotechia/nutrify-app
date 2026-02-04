'use client';

import { DietPlan, Patient } from '@/types/database';
import { deleteDietPlan } from '@/app/(dashboard)/diet-plans/actions';
import { Eye, Trash2, CalendarDays, Search } from 'lucide-react';
import { useState, useTransition } from 'react';
import PlanDetailsModal from './plan-details-modal';

interface PlanListProps {
    plans: (DietPlan & { patients: Patient | null })[];
}

export default function PlanList({ plans }: PlanListProps) {
    const [selectedPlan, setSelectedPlan] = useState<(DietPlan & { patients: Patient | null }) | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [, startTransition] = useTransition();

    const filteredPlans = plans.filter(plan =>
        plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (plan.patients?.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (plan.goal || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        if (customConfirm('Tem certeza que deseja excluir este plano? Esta ação não pode ser desfeita.')) {
            startTransition(async () => {
                await deleteDietPlan(id);
            });
        }
    };

    // Simple custom confirm alternative or use window.confirm
    const customConfirm = (msg: string) => window.confirm(msg);

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-300 overflow-hidden animate-in fade-in duration-700">
            {/* Header / Filter */}
            <div className="p-6 border-b border-gray-300 flex flex-col md:flex-row justify-between items-center gap-4">
                <h3 className="text-lg font-bold text-gray-800">Planos Cadastrados</h3>

                <div className="relative w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Pesquisar planos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-72 pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-300/50">
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Título</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Paciente</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Objetivo</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Período</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredPlans.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    Nenhum plano encontrado.
                                </td>
                            </tr>
                        ) : (
                            filteredPlans.map(plan => (
                                <tr key={plan.id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-gray-900">{plan.name}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                                                {plan.patients?.full_name?.charAt(0) || '?'}
                                            </div>
                                            <span className="text-sm text-gray-600">{plan.patients?.full_name || 'Sem paciente'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium">
                                            {plan.goal || '-'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                            <CalendarDays size={14} />
                                            <span>
                                                {plan.start_date ? new Date(plan.start_date).toLocaleDateString('pt-BR') : '?'} -
                                                {plan.end_date ? new Date(plan.end_date).toLocaleDateString('pt-BR') : '?'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-100"> {/* Visible by default for mobile, maybe group-hover for desktop if wanted */}
                                            <button
                                                onClick={() => setSelectedPlan(plan)}
                                                className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                                title="Visualizar Detalhes"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(plan.id)}
                                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                                title="Excluir Plano"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selectedPlan && (
                <PlanDetailsModal
                    isOpen={!!selectedPlan}
                    onClose={() => setSelectedPlan(null)}
                    plan={selectedPlan}
                />
            )}
        </div>
    );
}
