'use client';

import { useState, useTransition } from 'react';
import type { Patient } from '@/types/database';
import AnamnesisForm from './anamnesis-form';
import PlanningTab from './planning-tab';
import Link from 'next/link';
import { ArrowLeft, Edit, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { updatePatient } from '@/app/patients/actions';

export default function PatientDetailClient({ patient }: { patient: Patient }) {
    const [activeTab, setActiveTab] = useState<'personal' | 'anamnesis' | 'planning'>('personal');

    // Helper para iniciais

    const initials = patient.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 transition-colors duration-300">
            {/* Sticky Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 pt-6 pb-0 shadow-sm transition-colors duration-300">
                <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                        <Link href="/patients" className="flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors mb-2">
                            <ArrowLeft size={16} className="mr-1" />
                            Voltar para lista
                        </Link>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold border-2 border-primary/20">
                                {initials}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{patient.full_name}</h1>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                    <span>{calculateAge(patient.birth_date)} anos</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                    <span>{patient.gender === 'M' ? 'Masculino' : 'Feminino'}</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                    <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded text-xs uppercase tracking-wider">Ativo</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Theme toggler removed as per user request */}
                    </div>
                </div>

                {/* Tab Navigation - Integrated */}
                <nav className="flex space-x-8 overflow-x-auto hide-scrollbar">
                    <TabButton
                        active={activeTab === 'personal'}
                        onClick={() => setActiveTab('personal')}
                        icon="person"
                        label="Dados Pessoais"
                    />
                    <TabButton
                        active={activeTab === 'anamnesis'}
                        onClick={() => setActiveTab('anamnesis')}
                        icon="history_edu"
                        label="Anamnese"
                    />
                    <TabButton
                        active={activeTab === 'planning'}
                        onClick={() => setActiveTab('planning')}
                        icon="calculate"
                        label="Planejamento"
                    />
                </nav>
            </header>

            {/* Main Content Area - Full Width */}
            <main className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-8">
                <div className="max-w-full mx-auto animate-in fade-in duration-500">
                    {activeTab === 'personal' && <PersonalDataTab patient={patient} />}
                    {activeTab === 'anamnesis' && <AnamnesisForm patientId={patient.id} />}
                    {activeTab === 'planning' && <PlanningTab patient={patient} />}
                </div>
            </main>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
    return (
        <button
            onClick={onClick}
            className={`pb-4 px-2 border-b-2 font-medium flex items-center gap-2 transition-all whitespace-nowrap ${active
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                }`}
        >
            <span className="material-symbols-outlined text-[20px]">{icon}</span>
            {label}
        </button>
    );
}

// Helpers duplicated here to avoid hoisting issues before defined
function calculateAge(birthDate: string): number {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
}


function PersonalDataTab({ patient }: { patient: Patient }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSuccess(false);
        const formData = new FormData(e.currentTarget);

        startTransition(async () => {
            const result = await updatePatient(patient.id, formData);
            if (result.success) {
                setSuccess(true);
                setIsEditing(false);
                setTimeout(() => setSuccess(false), 3000);
            } else {
                setError(result.error);
            }
        });
    }

    const activityLevelLabel: Record<string, string> = {
        sedentary: 'Sedentário',
        light: 'Leve',
        moderate: 'Moderado',
        intense: 'Intenso'
    };

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Status Messages */}
            {success && (
                <div className="p-4 bg-emerald-100 border border-emerald-200 rounded-xl flex gap-3 text-sm animate-in slide-in-from-top-2 shadow-sm items-center">
                    <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
                    <span className="text-emerald-800 font-bold">Dados atualizados com sucesso!</span>
                </div>
            )}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3 text-sm animate-in slide-in-from-top-2 shadow-sm items-center">
                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                    <span className="text-red-800 font-bold">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Section 1: Informações Básicas (Card Estendido) */}
                <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-3">
                            <span className="w-1 h-6 bg-primary rounded-full"></span>
                            Informações Básicas
                        </h2>
                        {!isEditing && (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="text-sm font-medium text-primary hover:text-primary-dark flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-colors"
                            >
                                <Edit size={16} /> Edit
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {/* Nome */}
                        <div>
                            <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-2">Nome Completo</label>
                            {isEditing ? (
                                <input name="full_name" defaultValue={patient.full_name} required className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all" />
                            ) : (
                                <p className="text-xl font-medium text-gray-900">{patient.full_name}</p>
                            )}
                        </div>
                        {/* Email */}
                        <div>
                            <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-2">Email</label>
                            {isEditing ? (
                                <input name="email" type="email" defaultValue={patient.email || ''} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all" />
                            ) : (
                                <p className="text-xl font-medium text-gray-900">{patient.email || '-'}</p>
                            )}
                        </div>
                        {/* Telefone (Simulado - campo não existe no DB mas mantendo o placeholder visual) */}
                        <div>
                            <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-2">Telefone</label>
                            {isEditing ? (
                                <input
                                    name="phone"
                                    defaultValue={patient.phone || ''}
                                    placeholder="19 9 99999999"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                    maxLength={13}
                                    onChange={(e) => {
                                        let v = e.target.value.replace(/\D/g, '');
                                        if (v.length > 11) v = v.slice(0, 11);

                                        if (v.length > 3) {
                                            v = v.replace(/^(\d{2})(\d)(\d+)/, '$1 $2 $3');
                                        } else if (v.length > 2) {
                                            v = v.replace(/^(\d{2})(\d+)/, '$1 $2');
                                        }
                                        e.target.value = v;
                                    }}
                                />
                            ) : (
                                <p className="text-xl font-medium text-gray-900">{patient.phone || '-'}</p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Section 2: Grid 2 Colunas (Dados Físicos & Estilo de Vida) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Dados Físicos */}
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 h-full">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-3 mb-8">
                            <span className="w-1 h-6 bg-primary rounded-full"></span>
                            Dados Físicos & IMC
                        </h2>

                        <div className="grid grid-cols-2 gap-6">
                            {/* Altura */}
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">Altura</label>
                                <div className="flex items-baseline gap-1">
                                    {isEditing ? (
                                        <input name="height" type="number" step="0.01" defaultValue={patient.height} className="w-24 bg-white border rounded px-2 py-1 text-lg font-bold" />
                                    ) : (
                                        <span className="text-3xl font-bold text-gray-900">{patient.height}</span>
                                    )}
                                    <span className="text-sm text-gray-500">cm</span>
                                </div>
                            </div>

                            {/* Peso */}
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">Peso</label>
                                <div className="flex items-baseline gap-1">
                                    {isEditing ? (
                                        <input name="weight" type="number" step="0.1" defaultValue={patient.weight} className="w-24 bg-white border rounded px-2 py-1 text-lg font-bold" />
                                    ) : (
                                        <span className="text-3xl font-bold text-gray-900">{patient.weight}</span>
                                    )}
                                    <span className="text-sm text-gray-500">kg</span>
                                </div>
                            </div>

                            {/* IMC */}
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 col-span-2 sm:col-span-1">
                                <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">IMC Calculado</label>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-bold text-primary">
                                        {(patient.weight / ((patient.height / 100) ** 2)).toFixed(1)}
                                    </span>
                                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold ml-2">ATUAL</span>
                                </div>
                            </div>

                            {/* Sexo (Info Extra) */}
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 col-span-2 sm:col-span-1">
                                <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">Sexo Biológico</label>
                                {isEditing ? (
                                    <select name="gender" defaultValue={patient.gender} className="w-full bg-white border rounded px-2 py-1">
                                        <option value="M">Masculino</option>
                                        <option value="F">Feminino</option>
                                    </select>
                                ) : (
                                    <span className="text-xl font-bold text-gray-900">{patient.gender === 'M' ? 'Masculino' : 'Feminino'}</span>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Estilo de Vida & Histórico */}
                    <div className="flex flex-col gap-8 h-full">
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex-1">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-3 mb-8">
                                <span className="w-1 h-6 bg-primary rounded-full"></span>
                                Estilo de Vida
                            </h2>

                            <div className="space-y-8">
                                {/* Atividade */}
                                <div>
                                    <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-3">Nível de Atividade</label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                                            <span className="material-symbols-outlined">directions_run</span>
                                        </div>
                                        <div>
                                            {isEditing ? (
                                                <select name="activity_level" defaultValue={patient.activity_level} className="bg-gray-50 p-2 rounded border border-gray-200">
                                                    <option value="sedentary">Sedentário</option>
                                                    <option value="light">Leve</option>
                                                    <option value="moderate">Moderado</option>
                                                    <option value="intense">Intenso</option>
                                                </select>
                                            ) : (
                                                <>
                                                    <p className="text-xl font-bold text-gray-900">{activityLevelLabel[patient.activity_level]}</p>
                                                    <p className="text-sm text-gray-500">Fator de atividade física registrado</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="h-px bg-gray-100"></div>
                                {/* Alergias */}
                                <div>
                                    <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-3">Alergias & Restrições</label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                            <span className="material-symbols-outlined">check_circle</span>
                                        </div>
                                        <div className="flex-1">
                                            {isEditing ? (
                                                <input name="allergies" defaultValue={patient.allergies?.join(', ') || ''} className="w-full p-2 rounded border bg-gray-50" placeholder="Ex: Glúten, Leite..." />
                                            ) : (
                                                <p className="text-lg font-medium text-gray-900">
                                                    {patient.allergies && patient.allergies.length > 0 ? patient.allergies.join(', ') : 'Nenhuma alergia registrada.'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Meta Info */}
                        <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">Data Nascimento</label>
                                    <p className="text-sm font-medium text-gray-900">
                                        {isEditing ? (
                                            <input name="birth_date" type="date" className="p-1 border rounded bg-transparent" defaultValue={patient.birth_date.split('T')[0]} />
                                        ) : formatDate(patient.birth_date)}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-wider font-bold text-gray-500 mb-1">Data Cadastro</label>
                                    <p className="text-sm font-medium text-gray-900">{formatDate(patient.created_at)}</p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Form Actions Footer */}
                {isEditing && (
                    <div className="fixed bottom-6 right-8 flex gap-4 z-50 animate-in slide-in-from-bottom-4 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="px-6 py-3 rounded-xl bg-white text-gray-700 font-bold border border-gray-200 hover:bg-gray-50 shadow-lg"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-lg shadow-primary/30 flex items-center gap-2"
                        >
                            <Save size={18} />
                            {isPending ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                )}

            </form>
        </div>
    );
}
