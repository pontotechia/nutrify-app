import React from 'react';
import {
    Users, CalendarDays,
    Search, Bell, Calendar, Plus,
    CreditCard, PieChart, Check, Lightbulb, ChevronRight,
    Activity, Clock
} from 'lucide-react';
import { getDashboardStats } from './actions';

export default async function DashboardPage() {
    const stats = await getDashboardStats();

    return (
        <div className="min-h-full bg-gray-50">
            {/* Header Glassmorphic */}
            <header className="h-20 bg-surface-light/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 px-8 flex items-center justify-between">
                <div className="flex-1 max-w-xl">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                        <input
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/50 text-gray-700 transition-all shadow-inner outline-none placeholder-gray-400"
                            placeholder="Buscar pacientes ou dietas..."
                            type="text"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                        <Bell size={24} />
                        <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                    <div className="h-6 w-px bg-gray-200"></div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                        <Calendar size={18} />
                        <span>{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}.</span>
                    </div>
                </div>
            </header>

            {/* Dashboard Body */}
            <div className="p-8 max-w-7xl mx-auto w-full pb-20">

                {/* Saudação */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Bom dia, Nutricionista! 👋</h2>
                        <p className="text-gray-500">Aqui está o resumo do seu consultório.</p>
                    </div>
                    <button className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-primary/30 flex items-center gap-2 transition-all active:scale-95">
                        <Plus size={20} />
                        Nova Consulta
                    </button>
                </div>

                {/* Cards de Métricas */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
                    {/* Card 1 - Novos (Mês) */}
                    <StatCard
                        icon={<CalendarDays size={32} />}
                        value={stats.newPatients.toString()}
                        label="Novos este Mês"
                        iconBg="bg-blue-50"
                        iconColor="text-blue-600"
                    />
                    {/* Card 2 - Total */}
                    <StatCard
                        icon={<Users size={32} />}
                        value={stats.totalPatients.toString()}
                        label="Total Pacientes"
                        iconBg="bg-purple-50"
                        iconColor="text-purple-600"
                    />
                    {/* Card 3 - Ativos */}
                    <StatCard
                        icon={<Activity size={32} />}
                        value={stats.activePatients.toString()}
                        label="Pacientes Ativos"
                        iconBg="bg-emerald-50"
                        iconColor="text-emerald-600"
                    />
                    {/* Card 4 - Pendentes */}
                    <StatCard
                        icon={<Clock size={32} />}
                        value={stats.pendingPatients.toString()}
                        label="Pendentes"
                        iconBg="bg-orange-50"
                        iconColor="text-orange-600"
                    />
                </div>

                {/* Grid Principal (Checklist + Sidebar Lateral) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Welcome Checklist */}
                    <div className="lg:col-span-2 bg-surface-light rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl">🎉</span>
                                <h3 className="text-xl font-bold text-gray-900">Bem-vindo ao Nutrify!</h3>
                            </div>
                            <p className="text-gray-600 mb-6 leading-relaxed">
                                Sua conta foi criada com sucesso. A plataforma está pronta para otimizar seus atendimentos. Em breve você poderá:
                            </p>
                            <ul className="space-y-4">
                                <ChecklistItem text="Cadastrar e gerenciar pacientes de forma centralizada" />
                                <ChecklistItem text="Agendar consultas com lembretes automáticos" />
                                <ChecklistItem text="Criar planos alimentares personalizados com nossa base de dados" />
                                <ChecklistItem text="Acompanhar o progresso e a evolução dos seus pacientes" />
                            </ul>
                        </div>
                    </div>

                    {/* Coluna Lateral */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* Dica do Dia (Gradiente) */}
                        <div className="bg-gradient-to-br from-primary to-emerald-600 rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
                            <div className="absolute bottom-0 right-0 -mr-6 -mb-6 text-white opacity-10">
                                <Lightbulb size={120} />
                            </div>
                            <div className="relative z-10">
                                <div className="bg-white/20 w-10 h-10 rounded-lg flex items-center justify-center mb-4 backdrop-blur-sm">
                                    <Lightbulb size={24} />
                                </div>
                                <h4 className="font-bold text-lg mb-2">Dica do Dia</h4>
                                <p className="text-sm text-emerald-50 leading-relaxed mb-4">
                                    Utilize a função de modelos prontos para agilizar a criação de dietas em até 50%.
                                </p>
                                <button className="text-xs font-bold uppercase tracking-wider bg-white text-primary px-4 py-2 rounded-lg shadow-sm hover:bg-emerald-50 transition-colors">
                                    Ver Modelos
                                </button>
                            </div>
                        </div>

                        {/* Próximas Consultas */}
                        <div className="bg-surface-light rounded-2xl p-6 border border-gray-100 shadow-sm">
                            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wide">Próximas Consultas</h4>
                            <div className="space-y-4">
                                <AppointmentItem name="João Paulo" time="14:00 - Retorno" />
                                <AppointmentItem name="Maria Almeida" time="15:30 - Primeira Vez" />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, value, label, iconBg, iconColor, trend }: {
    icon: React.ReactNode;
    value: string;
    label: string;
    iconBg: string;
    iconColor: string;
    trend?: string;
}) {
    return (
        <div className="bg-surface-light p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className={`absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity ${iconColor}`}>
                {React.cloneElement(icon as React.ReactElement<{ size: number }>, { size: 64 })}
            </div>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${iconBg} ${iconColor}`}>
                    {icon}
                </div>
                {trend && (
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">{trend}</span>
                )}
            </div>
            <div>
                <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
                <p className="text-sm font-medium text-gray-500 mt-1">{label}</p>
            </div>
        </div>
    );
}

function ChecklistItem({ text }: { text: string }) {
    return (
        <li className="flex items-start gap-3">
            <div className="mt-1 min-w-[20px] h-5 rounded-full bg-green-100 flex items-center justify-center">
                <Check size={12} className="text-green-600 font-bold" />
            </div>
            <span className="text-gray-700 text-sm">{text}</span>
        </li>
    );
}

function AppointmentItem({ name, time }: { name: string, time: string }) {
    return (
        <div className="flex items-center gap-3 group cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                {name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{name}</p>
                <p className="text-xs text-gray-500">{time}</p>
            </div>
            <ChevronRight size={18} className="text-gray-400 group-hover:text-primary transition-colors" />
        </div>
    );
}
