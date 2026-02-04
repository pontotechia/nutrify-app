'use client';

import { useState, useEffect, useTransition } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { getAnamnesis, saveAnamnesis } from '@/app/patients/actions';
import type { AnamnesisData, AnamnesisRecord } from '@/types/anamnesis';

interface AnamnesisFormProps {
    patientId: string;
}

export default function AnamnesisForm({ patientId }: AnamnesisFormProps) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [existingData, setExistingData] = useState<AnamnesisRecord | null>(null);

    // Form state
    const [formData, setFormData] = useState<AnamnesisData>({
        objective: 'weight_loss',
        lifestyle: {
            activity_level: 'sedentary',
            sleep_hours: 8,
            smoker: false,
            alcohol_frequency: 'never',
        },
        nutrition: {
            meals_per_day: 3,
            water_intake_liters: 2,
            allergies: [],
            food_aversions: '',
        },
        clinical: {
            pathologies: '',
            medications: '',
        },
    });

    // Load existing anamnesis
    useEffect(() => {
        let isMounted = true;

        getAnamnesis(patientId).then(result => {
            if (isMounted) {
                if (result.success && result.data) {
                    setExistingData(result.data);
                    setFormData(result.data.data);
                }
                setError(null);
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
        };
    }, [patientId]);

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        startTransition(async () => {
            const result = await saveAnamnesis(patientId, formData);
            if (result.success) {
                setExistingData(result.data);
                setSuccess(true);
                setTimeout(() => setSuccess(false), 3000);
            } else {
                setError(result.error);
            }
        });
    }

    function handleAllergiesChange(value: string) {
        setFormData(prev => ({
            ...prev,
            nutrition: {
                ...prev.nutrition,
                allergies: value ? value.split(',').map(a => a.trim()).filter(Boolean) : [],
            },
        }));
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <p className="text-gray-500">Carregando dados...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-[1600px] mx-auto pb-10">
            {/* Success Message */}
            {success && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3 animate-in slide-in-from-top-2">
                    <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
                    <div>
                        <p className="text-green-900 font-medium text-sm">Anamnese salva com sucesso!</p>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 animate-in slide-in-from-top-2">
                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                    <div>
                        <p className="text-red-900 font-medium text-sm">{error}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Coluna 1: Objetivo & Estilo de Vida */}
                <div className="space-y-8">
                    <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary">flag</span>
                            Objetivo Principal
                        </h4>
                        <div>
                            <select
                                required
                                value={formData.objective}
                                onChange={e => setFormData(prev => ({ ...prev, objective: e.target.value as 'weight_loss' | 'hypertrophy' | 'maintenance' | 'reeducation' }))}
                                className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900 transition-all"
                            >
                                <option value="weight_loss">Emagrecimento</option>
                                <option value="hypertrophy">Hipertrofia (Ganho Muscular)</option>
                                <option value="maintenance">Manutenção</option>
                                <option value="reeducation">Reeducação Alimentar</option>
                            </select>
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary">self_improvement</span>
                            Estilo de Vida
                        </h4>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                    Atividade Física <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.lifestyle.activity_level}
                                    onChange={e => setFormData(prev => ({
                                        ...prev,
                                        lifestyle: { ...prev.lifestyle, activity_level: e.target.value as 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' }
                                    }))}
                                    className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all"
                                >
                                    <option value="sedentary">Sedentário</option>
                                    <option value="lightly_active">Leve (1-3x)</option>
                                    <option value="moderately_active">Moderado (3-5x)</option>
                                    <option value="very_active">Intenso (6-7x)</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                        Sono (h) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="24"
                                        step="0.5"
                                        required
                                        value={formData.lifestyle.sleep_hours}
                                        onChange={e => setFormData(prev => ({
                                            ...prev,
                                            lifestyle: { ...prev.lifestyle, sleep_hours: parseFloat(e.target.value) }
                                        }))}
                                        className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-center font-bold text-gray-900 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                        Fumante?
                                    </label>
                                    <select
                                        required
                                        value={formData.lifestyle.smoker ? 'yes' : 'no'}
                                        onChange={e => setFormData(prev => ({
                                            ...prev,
                                            lifestyle: { ...prev.lifestyle, smoker: e.target.value === 'yes' }
                                        }))}
                                        className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all"
                                    >
                                        <option value="no">Não</option>
                                        <option value="yes">Sim</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                    Álcool
                                </label>
                                <select
                                    required
                                    value={formData.lifestyle.alcohol_frequency}
                                    onChange={e => setFormData(prev => ({
                                        ...prev,
                                        lifestyle: { ...prev.lifestyle, alcohol_frequency: e.target.value as 'never' | 'socially' | 'frequently' }
                                    }))}
                                    className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all"
                                >
                                    <option value="never">Nunca</option>
                                    <option value="socially">Socialmente</option>
                                    <option value="frequently">Frequentemente</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Coluna 2: Nutrição */}
                <div className="space-y-8">
                    <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary">restaurant</span>
                            Nutrição
                        </h4>
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Refeições/Dia</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        required
                                        value={formData.nutrition.meals_per_day}
                                        onChange={e => setFormData(prev => ({
                                            ...prev,
                                            nutrition: { ...prev.nutrition, meals_per_day: parseInt(e.target.value) }
                                        }))}
                                        className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-center font-bold text-gray-900 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Água (L)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="10"
                                        step="0.5"
                                        required
                                        value={formData.nutrition.water_intake_liters}
                                        onChange={e => setFormData(prev => ({
                                            ...prev,
                                            nutrition: { ...prev.nutrition, water_intake_liters: parseFloat(e.target.value) }
                                        }))}
                                        className="w-full h-11 px-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-center font-bold text-gray-900 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Alergias Alimentares</label>
                                <textarea
                                    value={formData.nutrition.allergies.join(', ')}
                                    onChange={e => handleAllergiesChange(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all resize-none h-24"
                                    placeholder="Ex: Lactose, Glúten..."
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Aversões</label>
                                <textarea
                                    value={formData.nutrition.food_aversions}
                                    onChange={e => setFormData(prev => ({
                                        ...prev,
                                        nutrition: { ...prev.nutrition, food_aversions: e.target.value }
                                    }))}
                                    className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all resize-none h-24"
                                    placeholder="O que o paciente não come..."
                                />
                            </div>
                        </div>
                    </section>
                </div>

                {/* Coluna 3: Clínico */}
                <div className="space-y-8">
                    <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary">medical_services</span>
                            Clínico
                        </h4>
                        <div className="space-y-6 flex-1">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                    Patologias
                                </label>
                                <textarea
                                    value={formData.clinical.pathologies}
                                    onChange={e => setFormData(prev => ({
                                        ...prev,
                                        clinical: { ...prev.clinical, pathologies: e.target.value }
                                    }))}
                                    className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all resize-none h-40"
                                    placeholder="Doenças pré-existentes..."
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                    Medicamentos
                                </label>
                                <textarea
                                    value={formData.clinical.medications}
                                    onChange={e => setFormData(prev => ({
                                        ...prev,
                                        clinical: { ...prev.clinical, medications: e.target.value }
                                    }))}
                                    className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-gray-900 transition-all resize-none h-40"
                                    placeholder="Uso contínuo..."
                                />
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Floating Submit Button */}
            <div className="fixed bottom-6 right-8 z-50 animate-in slide-in-from-bottom-4">
                <button
                    type="submit"
                    disabled={isPending}
                    className="h-14 px-8 rounded-full bg-primary hover:bg-primary-dark text-white font-bold shadow-2xl shadow-primary/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 hover:scale-105"
                >
                    <span className="material-symbols-outlined">save</span>
                    {isPending ? 'Salvando...' : 'Salvar Anamnese'}
                </button>
            </div>
        </form>
    );
}
