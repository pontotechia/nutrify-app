'use client';

import { DietPlan, Patient } from '@/types/database';
import { X, Calendar, Activity, Info, Target } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PlanDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    plan: DietPlan & { patients: Patient | null };
}

export default function PlanDetailsModal({ isOpen, onClose, plan }: PlanDetailsModalProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isOpen) {
            // Set visible after a microscopic delay to ensure animation plays if mounting
            requestAnimationFrame(() => setIsVisible(true));
            document.body.style.overflow = 'hidden';
        } else {
            timer = setTimeout(() => {
                setIsVisible(false);
                document.body.style.overflow = 'unset';
            }, 300);
        }
        return () => clearTimeout(timer);
    }, [isOpen]);

    if (!isOpen && !isVisible) return null;

    const macros = plan.config_macros as { calories: number; protein_pct: number; carb_pct: number; fat_pct: number } | null;

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className={`bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative z-10 transform transition-all duration-300 ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'}`}>

                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-100 px-8 py-6 flex justify-between items-start z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{plan.name}</h2>
                        <p className="text-gray-500 font-medium">Paciente: <span className="text-primary">{plan.patients?.full_name}</span></p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors text-gray-500"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 space-y-8">

                    {/* Objetivo e Datas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
                            <h3 className="text-xs uppercase font-bold text-emerald-600 mb-2 flex items-center gap-2">
                                <Target size={16} /> Objetivo
                            </h3>
                            <p className="text-lg font-semibold text-emerald-900">{plan.goal || 'Não definido'}</p>
                        </div>
                        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                            <h3 className="text-xs uppercase font-bold text-blue-600 mb-2 flex items-center gap-2">
                                <Calendar size={16} /> Período
                            </h3>
                            <p className="text-lg font-semibold text-blue-900">
                                {plan.start_date ? new Date(plan.start_date).toLocaleDateString('pt-BR') : '-'}
                                <span className="mx-2 text-blue-400">até</span>
                                {plan.end_date ? new Date(plan.end_date).toLocaleDateString('pt-BR') : '-'}
                            </p>
                        </div>
                    </div>

                    {/* Macros */}
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Activity className="text-primary" /> Configuração Nutricional
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <MacroCard label="Calorias" value={`${macros?.calories || 0} kcal`} />
                            <MacroCard label="Proteína" value={`${macros?.protein_pct || 0}%`} />
                            <MacroCard label="Carboidrato" value={`${macros?.carb_pct || 0}%`} />
                            <MacroCard label="Gordura" value={`${macros?.fat_pct || 0}%`} />
                        </div>
                    </div>

                    {/* Regras Especiais */}
                    {plan.special_rules && plan.special_rules.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Regras Especiais</h3>
                            <div className="flex flex-wrap gap-2">
                                {plan.special_rules.map((rule, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium border border-gray-200">
                                        {rule}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Observações */}
                    {plan.recommendations && (
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Info className="text-primary" /> Recomendações Extras
                            </h3>
                            <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 text-amber-900 leading-relaxed whitespace-pre-wrap">
                                {plan.recommendations}
                            </div>
                        </div>
                    )}

                    {plan.is_active && (
                        <div className="flex justify-end pt-4">
                            <span className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full text-sm font-bold">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                Plano Ativo
                            </span>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

function MacroCard({ label, value }: { label: string, value: string }) {
    return (
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-center">
            <span className="block text-xs uppercase font-bold text-gray-400 mb-1">{label}</span>
            <span className="block text-xl font-bold text-gray-800">{value}</span>
        </div>
    );
}
