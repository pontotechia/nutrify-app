'use client';

import { useState, useEffect, useTransition } from 'react';
import {
    Users, UserPlus, Activity, Clock,
    Search, Edit, Trash2,
    Plus, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { getPatients, createPatient, updatePatient, deletePatient, getAnamnesis, saveAnamnesis } from '@/app/patients/actions';
import type { Patient, ActivityLevel } from '@/types/database';
import type { AnamnesisData, AnamnesisRecord } from '@/types/anamnesis';
import { CheckCircle, AlertCircle } from 'lucide-react';

// Activity level labels and colors
const activityLevelConfig: Record<ActivityLevel, { label: string; color: string }> = {
    sedentary: { label: 'Sedentário', color: 'bg-gray-500 text-white border-gray-600 dark:bg-gray-600 dark:text-white dark:border-gray-500' },
    light: { label: 'Leve', color: 'bg-blue-500 text-white border-blue-600 dark:bg-blue-600 dark:text-white dark:border-blue-500' },
    moderate: { label: 'Moderado', color: 'bg-orange-500 text-white border-orange-600 dark:bg-orange-600 dark:text-white dark:border-orange-500' },
    intense: { label: 'Intenso', color: 'bg-green-500 text-white border-green-600 dark:bg-green-600 dark:text-white dark:border-green-500' },
};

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

function getInitials(name: string): string {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

export default function PatientsPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
    const [isPending, startTransition] = useTransition();

    // Load patients on mount
    useEffect(() => {
        let isMounted = true;

        getPatients().then(result => {
            if (isMounted) {
                if (result.success) {
                    setPatients(result.data);
                    setError(null);
                } else {
                    setError(result.error);
                }
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
        };
    }, []);

    async function refreshPatients() {
        setLoading(true);
        const result = await getPatients();
        if (result.success) {
            setPatients(result.data);
            setError(null);
        } else {
            setError(result.error);
        }
        setLoading(false);
    }

    // Filter patients by search term
    const filteredPatients = patients.filter(patient => {
        const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const search = normalize(searchTerm);
        const name = normalize(patient.full_name || '');
        const email = normalize(patient.email || '');

        return name.includes(search) || email.includes(search);
    });

    // Stats
    const totalPatients = patients.length;
    const activeThisMonth = patients.filter(p => {
        const created = new Date(p.created_at);
        const now = new Date();
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length;

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este paciente?')) return;

        startTransition(async () => {
            const result = await deletePatient(id);
            if (result.success) {
                setPatients(prev => prev.filter(p => p.id !== id));
            } else {
                alert(result.error);
            }
        });
    }

    return (
        <div className="flex-1 h-full overflow-y-auto overflow-x-hidden relative flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-20 w-full backdrop-blur-md bg-background-light/80 border-b border-gray-200/50 px-6 py-4 flex items-center justify-between">
                <div className="flex flex-col">
                    <h2 className="text-2xl font-bold text-gray-900 leading-tight">Pacientes</h2>
                    <p className="text-sm text-gray-500 hidden sm:block">
                        Gerencie seus pacientes e acompanhe o progresso nutricional.
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2 transition-all active:scale-95"
                >
                    <Plus size={20} />
                    <span>Novo Paciente</span>
                </button>
            </header>

            <div className="p-6 md:p-8 max-w-[1600px] w-full mx-auto flex flex-col gap-8 pb-20">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={<Users size={24} />}
                        label="Total de Pacientes"
                        value={totalPatients.toString()}
                        trend="+12%"
                        iconBg="bg-purple-50"
                        iconColor="text-purple-600"
                    />
                    <StatCard
                        icon={<Activity size={24} />}
                        label="Pacientes Ativos"
                        value={totalPatients.toString()}
                        trend="+5%"
                        iconBg="bg-emerald-50"
                        iconColor="text-emerald-600"
                    />
                    <StatCard
                        icon={<UserPlus size={24} />}
                        label="Novos (Este Mês)"
                        value={activeThisMonth.toString()}
                        trend="+8%"
                        iconBg="bg-blue-50"
                        iconColor="text-blue-600"
                    />
                    <StatCard
                        icon={<Clock size={24} />}
                        label="Pendentes"
                        value="0"
                        trend="-2%"
                        trendDown
                        iconBg="bg-orange-50"
                        iconColor="text-orange-600"
                    />
                </div>

                {/* Table Section */}
                <div className="bg-surface-light rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                    {/* Controls */}
                    <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
                        <div className="relative w-full sm:max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="text-gray-400" size={20} />
                            </div>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary sm:text-sm transition-shadow"
                                placeholder="Buscar por nome ou email..."
                            />
                        </div>

                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="p-12 text-center text-gray-500">Carregando...</div>
                    ) : error ? (
                        <div className="p-12 text-center text-red-500">{error}</div>
                    ) : filteredPatients.length === 0 ? (
                        <EmptyState onAdd={() => setIsModalOpen(true)} hasPatients={patients.length > 0} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Paciente</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Idade</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Dados Físicos</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nível de Atividade</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cadastro</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredPatients.map((patient) => (
                                        <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                                                            {getInitials(patient.full_name)}
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <a
                                                            href={`/patients/${patient.id}`}
                                                            className="text-sm font-medium text-gray-900 hover:text-primary hover:underline cursor-pointer"
                                                        >
                                                            {patient.full_name}
                                                        </a>
                                                        <div className="text-xs text-gray-500">{patient.email || '-'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {calculateAge(patient.birth_date)} anos
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 font-medium">{patient.height} cm</div>
                                                <div className="text-xs text-gray-500">{patient.weight} kg</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${activityLevelConfig[patient.activity_level].color}`}>
                                                    {activityLevelConfig[patient.activity_level].label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(patient.created_at)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setEditingPatient(patient)}
                                                        className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(patient.id)}
                                                        disabled={isPending}
                                                        className="text-gray-400 hover:text-red-500 transition-colors p-1 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {filteredPatients.length > 0 && (
                        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700">
                                        Mostrando <span className="font-medium">1</span> a <span className="font-medium">{filteredPatients.length}</span> de{' '}
                                        <span className="font-medium">{filteredPatients.length}</span> resultados
                                    </p>
                                </div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                    <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                                        <ChevronLeft size={16} />
                                    </button>
                                    <button className="z-10 bg-primary/20 border-primary text-primary relative inline-flex items-center px-4 py-2 border text-sm font-medium">
                                        1
                                    </button>
                                    <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                                        <ChevronRight size={16} />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* New Patient Modal */}
            {isModalOpen && (
                <NewPatientModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        setIsModalOpen(false);
                        refreshPatients();
                    }}
                />
            )}

            {/* View Patient Modal with Tabs */}
            {editingPatient && (
                <ViewPatientModal
                    patient={editingPatient}
                    onClose={() => setEditingPatient(null)}
                    onSuccess={() => {
                        setEditingPatient(null);
                        refreshPatients();
                    }}
                />
            )}
        </div>
    );
}

// Stat Card Component
function StatCard({ icon, label, value, trend, trendDown = false, iconBg, iconColor }: {
    icon: React.ReactNode;
    label: string;
    value: string;
    trend: string;
    trendDown?: boolean;
    iconBg: string;
    iconColor: string;
}) {
    return (
        <div className="bg-surface-light p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-lg ${iconBg} ${iconColor}`}>
                    {icon}
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${trendDown
                    ? 'text-red-600 bg-red-50'
                    : 'text-emerald-600 bg-emerald-50'
                    }`}>
                    {trend}
                </span>
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <h3 className="text-3xl font-bold text-gray-900 mt-1">{value}</h3>
            </div>
        </div>
    );
}

// Empty State Component
function EmptyState({ onAdd, hasPatients }: { onAdd: () => void; hasPatients: boolean }) {
    return (
        <div className="p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">
                {hasPatients ? 'Nenhum paciente encontrado' : 'Nenhum paciente cadastrado'}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
                {hasPatients
                    ? 'Tente ajustar os filtros de busca.'
                    : 'Comece adicionando seu primeiro paciente.'}
            </p>
            {!hasPatients && (
                <button
                    onClick={onAdd}
                    className="mt-6 bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2 mx-auto transition-all"
                >
                    <Plus size={20} />
                    Adicionar Primeiro Paciente
                </button>
            )}
        </div>
    );
}

// New Patient Modal Component with Tabs
function NewPatientModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
    const [activeTab, setActiveTab] = useState<'personal' | 'anamnesis'>('personal');
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Patient data state
    const [patientData, setPatientData] = useState({
        full_name: '',
        email: '',
        birth_date: '',
        gender: '',
        height: '',
        weight: '',
        activity_level: '',
        allergies: '',
    });

    // Anamnesis data state
    const [anamnesisData, setAnamnesisData] = useState<AnamnesisData>({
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

    function handleAllergiesChange(value: string) {
        setAnamnesisData(prev => ({
            ...prev,
            nutrition: {
                ...prev.nutrition,
                allergies: value ? value.split(',').map(a => a.trim()).filter(Boolean) : [],
            },
        }));
    }

    async function handleSubmit() {
        setError(null);

        // Validate required fields
        if (!patientData.full_name || !patientData.birth_date || !patientData.gender ||
            !patientData.height || !patientData.weight || !patientData.activity_level) {
            setError('Por favor, preencha todos os campos obrigatórios na aba "Dados Pessoais".');
            setActiveTab('personal');
            return;
        }

        const formData = new FormData();
        formData.set('full_name', patientData.full_name);
        formData.set('email', patientData.email);
        formData.set('birth_date', patientData.birth_date);
        formData.set('gender', patientData.gender);
        formData.set('height', patientData.height);
        formData.set('weight', patientData.weight);
        formData.set('activity_level', patientData.activity_level);

        const allergiesArray = patientData.allergies
            ? patientData.allergies.split(',').map(a => a.trim()).filter(Boolean)
            : [];
        formData.set('allergies', JSON.stringify(allergiesArray));

        startTransition(async () => {
            // First create the patient
            const patientResult = await createPatient(formData);
            if (!patientResult.success) {
                setError(patientResult.error);
                return;
            }

            // Then save the anamnesis
            const anamnesisResult = await saveAnamnesis(patientResult.data.id, anamnesisData);
            if (!anamnesisResult.success) {
                // Patient created but anamnesis failed - still success but show warning
                console.warn('Anamnesis failed to save:', anamnesisResult.error);
            }

            onSuccess();
        });
    }

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Novo Paciente</h3>
                            <p className="text-sm text-gray-500 mt-1">Preencha os dados do paciente</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="border-b border-gray-200 flex bg-gray-50">
                        <button
                            onClick={() => setActiveTab('personal')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'personal' ? 'border-b-2 border-primary text-primary bg-white' : 'text-gray-600 hover:text-gray-900'}`}
                        >
                            Dados Pessoais
                        </button>
                        <button
                            onClick={() => setActiveTab('anamnesis')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'anamnesis' ? 'border-b-2 border-primary text-primary bg-white' : 'text-gray-600 hover:text-gray-900'}`}
                        >
                            Anamnese
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2">
                                <AlertCircle className="text-red-600 flex-shrink-0" size={18} />
                                <p className="text-red-700 text-sm">{error}</p>
                            </div>
                        )}

                        {activeTab === 'personal' ? (
                            <div className="space-y-6">
                                {/* Personal Info Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Informações Básicas</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo <span className="text-red-500">*</span></label>
                                            <input type="text" required value={patientData.full_name} onChange={e => setPatientData(prev => ({ ...prev, full_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="Ex: Maria Silva" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input type="email" value={patientData.email} onChange={e => setPatientData(prev => ({ ...prev, email: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="email@exemplo.com" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento <span className="text-red-500">*</span></label>
                                            <input type="date" required value={patientData.birth_date} onChange={e => setPatientData(prev => ({ ...prev, birth_date: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Sexo Biológico <span className="text-red-500">*</span></label>
                                            <select required value={patientData.gender} onChange={e => setPatientData(prev => ({ ...prev, gender: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                                <option value="">Selecione</option>
                                                <option value="M">Masculino</option>
                                                <option value="F">Feminino</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Physical Data Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Dados Físicos</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Altura (cm) <span className="text-red-500">*</span></label>
                                            <input type="number" required min="50" max="250" value={patientData.height} onChange={e => setPatientData(prev => ({ ...prev, height: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="175" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Peso (kg) <span className="text-red-500">*</span></label>
                                            <input type="number" required min="20" max="500" step="0.1" value={patientData.weight} onChange={e => setPatientData(prev => ({ ...prev, weight: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="70.5" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nível de Atividade <span className="text-red-500">*</span></label>
                                            <select required value={patientData.activity_level} onChange={e => setPatientData(prev => ({ ...prev, activity_level: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                                <option value="">Selecione</option>
                                                <option value="sedentary">Sedentário</option>
                                                <option value="light">Leve (1-3 dias/sem)</option>
                                                <option value="moderate">Moderado (3-5 dias/sem)</option>
                                                <option value="intense">Intenso (6-7 dias/sem)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Health Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Saúde</h4>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Alergias (separadas por vírgula)</label>
                                        <input type="text" value={patientData.allergies} onChange={e => setPatientData(prev => ({ ...prev, allergies: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="Ex: Glúten, Lactose, Amendoim" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Bloco 1: Objetivo */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">1. Objetivo Principal</h4>
                                    <select required value={anamnesisData.objective} onChange={e => setAnamnesisData(prev => ({ ...prev, objective: e.target.value as 'weight_loss' | 'hypertrophy' | 'maintenance' | 'reeducation' }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                        <option value="weight_loss">Emagrecimento</option>
                                        <option value="hypertrophy">Hipertrofia</option>
                                        <option value="maintenance">Manutenção</option>
                                        <option value="reeducation">Reeducação Alimentar</option>
                                    </select>
                                </div>

                                {/* Bloco 2: Estilo de Vida */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">2. Estilo de Vida</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Atividade Física</label>
                                            <select required value={anamnesisData.lifestyle.activity_level} onChange={e => setAnamnesisData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, activity_level: e.target.value as 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="sedentary">Sedentário</option>
                                                <option value="lightly_active">Leve (1-3x/sem)</option>
                                                <option value="moderately_active">Moderado (3-5x/sem)</option>
                                                <option value="very_active">Intenso (6-7x/sem)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Horas de Sono</label>
                                            <input type="number" min="0" max="24" step="0.5" required value={anamnesisData.lifestyle.sleep_hours} onChange={e => setAnamnesisData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, sleep_hours: parseFloat(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Fumante?</label>
                                            <select required value={anamnesisData.lifestyle.smoker ? 'yes' : 'no'} onChange={e => setAnamnesisData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, smoker: e.target.value === 'yes' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="no">Não</option>
                                                <option value="yes">Sim</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Álcool</label>
                                            <select required value={anamnesisData.lifestyle.alcohol_frequency} onChange={e => setAnamnesisData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, alcohol_frequency: e.target.value as 'never' | 'socially' | 'frequently' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="never">Nunca</option>
                                                <option value="socially">Socialmente</option>
                                                <option value="frequently">Frequentemente</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Bloco 3: Nutrição */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">3. Nutrição</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Refeições/dia</label>
                                            <input type="number" min="1" max="10" required value={anamnesisData.nutrition.meals_per_day} onChange={e => setAnamnesisData(prev => ({ ...prev, nutrition: { ...prev.nutrition, meals_per_day: parseInt(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Água (litros/dia)</label>
                                            <input type="number" min="0" max="10" step="0.5" required value={anamnesisData.nutrition.water_intake_liters} onChange={e => setAnamnesisData(prev => ({ ...prev, nutrition: { ...prev.nutrition, water_intake_liters: parseFloat(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm text-gray-700 mb-1">Alergias Alimentares</label>
                                            <input type="text" value={anamnesisData.nutrition.allergies.join(', ')} onChange={e => handleAllergiesChange(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" placeholder="Lactose, Glúten..." />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm text-gray-700 mb-1">Aversões Alimentares</label>
                                            <textarea value={anamnesisData.nutrition.food_aversions} onChange={e => setAnamnesisData(prev => ({ ...prev, nutrition: { ...prev.nutrition, food_aversions: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Alimentos que não gosta..." />
                                        </div>
                                    </div>
                                </div>

                                {/* Bloco 4: Clínico */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">4. Informações Clínicas</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Patologias</label>
                                            <textarea value={anamnesisData.clinical.pathologies} onChange={e => setAnamnesisData(prev => ({ ...prev, clinical: { ...prev.clinical, pathologies: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Diabetes, Hipertensão..." />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Medicamentos</label>
                                            <textarea value={anamnesisData.clinical.medications} onChange={e => setAnamnesisData(prev => ({ ...prev, clinical: { ...prev.clinical, medications: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Medicamentos em uso..." />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-gray-200 px-6 py-4 flex justify-between items-center">
                        <div className="text-xs text-gray-500">
                            {activeTab === 'personal' ? 'Preencha os dados e vá para Anamnese' : 'Preencha a anamnese ou salve o paciente'}
                        </div>
                        <div className="flex gap-3">
                            <button type="button" onClick={onClose} className="px-6 h-11 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100">
                                Cancelar
                            </button>
                            {activeTab === 'personal' ? (
                                <button type="button" onClick={() => setActiveTab('anamnesis')} className="px-6 h-11 rounded-xl bg-gray-700 hover:bg-gray-800 text-white font-bold text-sm">
                                    Próximo: Anamnese
                                </button>
                            ) : (
                                <button type="button" onClick={handleSubmit} disabled={isPending} className="px-6 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-lg shadow-primary/30 disabled:opacity-50 flex items-center gap-2">
                                    {isPending ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Salvando...
                                        </>
                                    ) : (
                                        'Salvar Paciente'
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// View Patient Modal Component with Tabs
function ViewPatientModal({ patient, onClose, onSuccess }: { patient: Patient; onClose: () => void; onSuccess: () => void }) {
    const [activeTab, setActiveTab] = useState<'personal' | 'anamnesis'>('personal');
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [anamnesisLoading, setAnamnesisLoading] = useState(false);

    // Patient data state for editing
    const [patientData, setPatientData] = useState({
        full_name: patient.full_name,
        email: patient.email || '',
        birth_date: patient.birth_date,
        gender: patient.gender,
        height: patient.height.toString(),
        weight: patient.weight.toString(),
        activity_level: patient.activity_level,
        allergies: patient.allergies?.join(', ') || '',
    });

    // Anamnesis data state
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

    // Load existing anamnesis when tab changes to anamnesis
    useEffect(() => {
        if (activeTab === 'anamnesis') {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setAnamnesisLoading(true);
            getAnamnesis(patient.id).then(result => {
                if (result.success && result.data) {
                    setFormData(result.data.data);
                }
                setAnamnesisLoading(false);
            });
        }
    }, [activeTab, patient.id]);

    async function handlePersonalSubmit() {
        setError(null);
        setSuccess(false);

        const formDataObj = new FormData();
        formDataObj.set('full_name', patientData.full_name);
        formDataObj.set('email', patientData.email);
        formDataObj.set('birth_date', patientData.birth_date);
        formDataObj.set('gender', patientData.gender);
        formDataObj.set('height', patientData.height);
        formDataObj.set('weight', patientData.weight);
        formDataObj.set('activity_level', patientData.activity_level);
        const allergiesArray = patientData.allergies
            ? patientData.allergies.split(',').map(a => a.trim()).filter(Boolean)
            : [];
        formDataObj.set('allergies', JSON.stringify(allergiesArray));

        startTransition(async () => {
            const result = await updatePatient(patient.id, formDataObj);
            if (result.success) {
                setSuccess(true);
                setTimeout(() => {
                    setSuccess(false);
                    onSuccess();
                }, 1500);
            } else {
                setError(result.error);
            }
        });
    }

    function handleAnamnesisSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        startTransition(async () => {
            const result = await saveAnamnesis(patient.id, formData);
            if (result.success) {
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

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Editar Paciente</h3>
                            <p className="text-sm text-gray-500 mt-1">{patient.full_name}</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="border-b border-gray-200 flex bg-gray-50">
                        <button
                            onClick={() => setActiveTab('personal')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'personal' ? 'border-b-2 border-primary text-primary bg-white' : 'text-gray-600 hover:text-gray-900'}`}
                        >
                            Dados Pessoais
                        </button>
                        <button
                            onClick={() => setActiveTab('anamnesis')}
                            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'anamnesis' ? 'border-b-2 border-primary text-primary bg-white' : 'text-gray-600 hover:text-gray-900'}`}
                        >
                            Anamnese
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        {activeTab === 'personal' ? (
                            <div className="space-y-6">
                                {success && <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex gap-2"><CheckCircle className="text-green-600" size={18} /><p className="text-green-900 text-sm">Dados salvos com sucesso!</p></div>}
                                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2"><AlertCircle className="text-red-600" size={18} /><p className="text-red-900 text-sm">{error}</p></div>}

                                {/* Personal Info Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Informações Básicas</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo <span className="text-red-500">*</span></label>
                                            <input type="text" required value={patientData.full_name} onChange={e => setPatientData(prev => ({ ...prev, full_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input type="email" value={patientData.email} onChange={e => setPatientData(prev => ({ ...prev, email: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento <span className="text-red-500">*</span></label>
                                            <input type="date" required value={patientData.birth_date} onChange={e => setPatientData(prev => ({ ...prev, birth_date: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Sexo Biológico <span className="text-red-500">*</span></label>
                                            <select required value={patientData.gender} onChange={e => setPatientData(prev => ({ ...prev, gender: e.target.value as 'M' | 'F' }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                                <option value="M">Masculino</option>
                                                <option value="F">Feminino</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Physical Data Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Dados Físicos</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Altura (cm) <span className="text-red-500">*</span></label>
                                            <input type="number" required min="50" max="250" value={patientData.height} onChange={e => setPatientData(prev => ({ ...prev, height: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Peso (kg) <span className="text-red-500">*</span></label>
                                            <input type="number" required min="20" max="500" step="0.1" value={patientData.weight} onChange={e => setPatientData(prev => ({ ...prev, weight: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nível de Atividade <span className="text-red-500">*</span></label>
                                            <select required value={patientData.activity_level} onChange={e => setPatientData(prev => ({ ...prev, activity_level: e.target.value as 'sedentary' | 'light' | 'moderate' | 'intense' }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                                <option value="sedentary">Sedentário</option>
                                                <option value="light">Leve (1-3 dias/sem)</option>
                                                <option value="moderate">Moderado (3-5 dias/sem)</option>
                                                <option value="intense">Intenso (6-7 dias/sem)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Health Section */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Saúde</h4>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Alergias (separadas por vírgula)</label>
                                        <input type="text" value={patientData.allergies} onChange={e => setPatientData(prev => ({ ...prev, allergies: e.target.value }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900" placeholder="Ex: Glúten, Lactose, Amendoim" />
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <button type="button" onClick={onClose} className="px-6 h-11 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100">
                                        Cancelar
                                    </button>
                                    <button type="button" onClick={handlePersonalSubmit} disabled={isPending} className="px-6 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-lg shadow-primary/30 disabled:opacity-50 flex items-center gap-2">
                                        {isPending ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Salvando...
                                            </>
                                        ) : (
                                            'Salvar Dados Pessoais'
                                        )}
                                    </button>
                                </div>
                            </div>
                        ) : anamnesisLoading ? (
                            <div className="text-center py-8"><p className="text-gray-500">Carregando...</p></div>
                        ) : (
                            <form onSubmit={handleAnamnesisSubmit} className="space-y-6">
                                {success && <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex gap-2"><CheckCircle className="text-green-600" size={18} /><p className="text-green-900 text-sm">Anamnese salva com sucesso!</p></div>}
                                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2"><AlertCircle className="text-red-600" size={18} /><p className="text-red-900 text-sm">{error}</p></div>}

                                {/* Bloco 1: Objetivo */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">1. Objetivo Principal</h4>
                                    <select required value={formData.objective} onChange={e => setFormData(prev => ({ ...prev, objective: e.target.value as 'weight_loss' | 'hypertrophy' | 'maintenance' | 'reeducation' }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 text-gray-900">
                                        <option value="weight_loss">Emagrecimento</option>
                                        <option value="hypertrophy">Hipertrofia</option>
                                        <option value="maintenance">Manutenção</option>
                                        <option value="reeducation">Reeducação Alimentar</option>
                                    </select>
                                </div>

                                {/* Bloco 2: Estilo de Vida */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">2. Estilo de Vida</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Atividade Física</label>
                                            <select required value={formData.lifestyle.activity_level} onChange={e => setFormData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, activity_level: e.target.value as 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="sedentary">Sedentário</option>
                                                <option value="lightly_active">Leve (1-3x/sem)</option>
                                                <option value="moderately_active">Moderado (3-5x/sem)</option>
                                                <option value="very_active">Intenso (6-7x/sem)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Horas de Sono</label>
                                            <input type="number" min="0" max="24" step="0.5" required value={formData.lifestyle.sleep_hours} onChange={e => setFormData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, sleep_hours: parseFloat(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Fumante?</label>
                                            <select required value={formData.lifestyle.smoker ? 'yes' : 'no'} onChange={e => setFormData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, smoker: e.target.value === 'yes' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="no">Não</option>
                                                <option value="yes">Sim</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Álcool</label>
                                            <select required value={formData.lifestyle.alcohol_frequency} onChange={e => setFormData(prev => ({ ...prev, lifestyle: { ...prev.lifestyle, alcohol_frequency: e.target.value as 'never' | 'socially' | 'frequently' } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900">
                                                <option value="never">Nunca</option>
                                                <option value="socially">Socialmente</option>
                                                <option value="frequently">Frequentemente</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Bloco 3: Nutrição */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">3. Nutrição</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Refeições/dia</label>
                                            <input type="number" min="1" max="10" required value={formData.nutrition.meals_per_day} onChange={e => setFormData(prev => ({ ...prev, nutrition: { ...prev.nutrition, meals_per_day: parseInt(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Água (litros/dia)</label>
                                            <input type="number" min="0" max="10" step="0.5" required value={formData.nutrition.water_intake_liters} onChange={e => setFormData(prev => ({ ...prev, nutrition: { ...prev.nutrition, water_intake_liters: parseFloat(e.target.value) } }))} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm text-gray-700 mb-1">Alergias Alimentares</label>
                                            <input type="text" value={formData.nutrition.allergies.join(', ')} onChange={e => handleAllergiesChange(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900" placeholder="Lactose, Glúten..." />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm text-gray-700 mb-1">Aversões Alimentares</label>
                                            <textarea value={formData.nutrition.food_aversions} onChange={e => setFormData(prev => ({ ...prev, nutrition: { ...prev.nutrition, food_aversions: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Alimentos que não gosta..." />
                                        </div>
                                    </div>
                                </div>

                                {/* Bloco 4: Clínico */}
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">4. Informações Clínicas</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Patologias</label>
                                            <textarea value={formData.clinical.pathologies} onChange={e => setFormData(prev => ({ ...prev, clinical: { ...prev.clinical, pathologies: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Diabetes, Hipertensão..." />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Medicamentos</label>
                                            <textarea value={formData.clinical.medications} onChange={e => setFormData(prev => ({ ...prev, clinical: { ...prev.clinical, medications: e.target.value } }))} className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 resize-none" rows={2} placeholder="Medicamentos em uso..." />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4 border-t">
                                    <button type="submit" disabled={isPending} className="px-6 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-lg shadow-primary/30 disabled:opacity-50">
                                        {isPending ? 'Salvando...' : 'Salvar Anamnese'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
