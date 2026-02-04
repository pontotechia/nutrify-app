'use client';

import React from 'react';
import {
    LayoutGrid,
    Users,
    CalendarDays,
    Utensils,
    MessageSquare,
    Settings,
    Lock,
} from 'lucide-react';

interface SidebarPreviewProps {
    clinicName: string;
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string | null;
}

export function SidebarPreview({
    clinicName,
    primaryColor,
    // secondaryColor, // TODO: Usar quando implementar tema completo
    logoUrl,
}: SidebarPreviewProps) {
    // Primeira letra para quando não há logo
    const initial = clinicName.charAt(0).toUpperCase() || 'N';

    return (
        <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col">
            {/* Browser Header */}
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center gap-4">
                <div className="flex gap-1.5">
                    <div className="size-3 rounded-full bg-red-400" />
                    <div className="size-3 rounded-full bg-yellow-400" />
                    <div className="size-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 bg-white border border-gray-200 rounded-md px-3 py-1 text-xs text-gray-400 flex items-center justify-center font-mono">
                    <Lock size={12} className="mr-1" />
                    nutrify.app/dashboard
                </div>
            </div>

            {/* Browser Body / App Content */}
            <div className="flex flex-1 overflow-hidden relative bg-gray-100">
                {/* Miniature Sidebar */}
                <div
                    className="w-56 flex flex-col h-full text-white shrink-0 p-4"
                    style={{ backgroundColor: '#111827' }}
                >
                    {/* Logo Area */}
                    <div className="flex items-center gap-3 mb-6">
                        {logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={logoUrl}
                                alt="Logo"
                                className="size-8 rounded-lg object-contain bg-white/10"
                            />
                        ) : (
                            <div
                                className="size-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                                style={{ backgroundColor: `${primaryColor}30` }}
                            >
                                <span style={{ color: primaryColor }}>{initial}</span>
                            </div>
                        )}
                        <div className="overflow-hidden">
                            <div className="font-bold text-xs leading-none mb-1 truncate text-white">
                                {clinicName || 'Nome da Clínica'}
                            </div>
                            <div
                                className="text-[9px] tracking-widest uppercase font-bold"
                                style={{ color: primaryColor }}
                            >
                                MODERN EDGE
                            </div>
                        </div>
                    </div>

                    {/* Nav Items */}
                    <div className="flex flex-col gap-1">
                        {/* Active Item */}
                        <NavItem
                            icon={<LayoutGrid size={16} />}
                            label="Dashboard"
                            isActive
                            primaryColor={primaryColor}
                        />

                        {/* Inactive Items */}
                        <NavItem icon={<Users size={16} />} label="Pacientes" />
                        <NavItem icon={<CalendarDays size={16} />} label="Agenda" />
                        <NavItem icon={<Utensils size={16} />} label="Planos" />
                        <NavItem icon={<MessageSquare size={16} />} label="Chat" />
                    </div>

                    {/* Bottom Settings */}
                    <div className="mt-auto border-t border-gray-800 pt-3">
                        <NavItem icon={<Settings size={16} />} label="Configurações" />
                    </div>
                </div>

                {/* Main Content Preview Area (Blurred Skeleton) */}
                <div className="flex-1 p-4 overflow-hidden">
                    <div className="flex flex-col gap-4 opacity-30 blur-[1px]">
                        {/* Header Shim */}
                        <div className="flex justify-between items-center mb-2">
                            <div className="h-6 w-32 bg-gray-300 rounded-lg" />
                            <div className="flex gap-2">
                                <div className="size-6 bg-gray-300 rounded-full" />
                                <div className="size-6 bg-gray-300 rounded-full" />
                            </div>
                        </div>

                        {/* Stats Cards Shim */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-200" />
                            <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-200" />
                            <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-200" />
                        </div>

                        {/* Table Shim */}
                        <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 h-32 p-3 flex flex-col gap-2">
                            <div className="h-3 w-1/3 bg-gray-200 rounded" />
                            <div className="h-3 w-full bg-gray-100 rounded mt-2" />
                            <div className="h-3 w-full bg-gray-100 rounded" />
                            <div className="h-3 w-full bg-gray-100 rounded" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function NavItem({
    icon,
    label,
    isActive = false,
    primaryColor = '#10B981',
}: {
    icon: React.ReactNode;
    label: string;
    isActive?: boolean;
    primaryColor?: string;
}) {
    if (isActive) {
        return (
            <div
                className="flex items-center gap-2 px-2 py-2 rounded-lg bg-white/5 relative overflow-hidden"
                style={{ borderLeft: `3px solid ${primaryColor}` }}
            >
                <span style={{ color: primaryColor }}>{icon}</span>
                <span
                    className="text-xs font-semibold"
                    style={{ color: primaryColor }}
                >
                    {label}
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 px-2 py-2 rounded-lg text-gray-400">
            {icon}
            <span className="text-xs font-medium">{label}</span>
        </div>
    );
}
