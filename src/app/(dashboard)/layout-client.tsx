'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutGrid, Users, CalendarDays, Utensils, MessageSquare,
    Settings, LogOut
} from 'lucide-react';
import { signOut } from '@/app/auth/actions';
import { useTenantTheme } from '@/providers/TenantThemeProvider';

export function DashboardLayoutClient({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
            {/* === SIDEBAR (#171717) === */}
            <Sidebar />

            {/* === CONTEÚDO PRINCIPAL === */}
            <main className="flex-1 md:ml-64 flex flex-col h-full overflow-y-auto">
                {children}
            </main>
        </div>
    );
}

function Sidebar() {
    const pathname = usePathname();
    const { branding } = useTenantTheme();

    // Primeira letra do nome para fallback quando não há logo
    const initial = branding.name.charAt(0).toUpperCase() || 'N';

    return (
        <aside className="hidden md:flex flex-col w-64 bg-sidebar-bg h-full fixed left-0 top-0 z-50 text-gray-400 border-r border-gray-800">
            {/* Logo Area - Agora dinâmico */}
            <div className="h-20 flex items-center px-6 border-b border-gray-800/50">
                <div className="flex items-center gap-3">
                    {branding.logoUrl ? (
                        <img
                            src={branding.logoUrl}
                            alt={`Logo ${branding.name}`}
                            className="w-10 h-10 rounded-lg object-contain bg-white/10"
                        />
                    ) : (
                        <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold"
                            style={{
                                backgroundColor: `${branding.primaryColor}20`,
                                color: branding.primaryColor
                            }}
                        >
                            {initial}
                        </div>
                    )}
                    <div>
                        <h1 className="text-white font-bold text-lg tracking-tight leading-none">
                            {branding.name}
                        </h1>
                        <span
                            className="text-xs font-medium tracking-wider"
                            style={{ color: branding.primaryColor }}
                        >
                            MODERN EDGE
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 no-scrollbar">
                <NavItem
                    href="/dashboard"
                    icon={<LayoutGrid size={20} />}
                    label="Dashboard"
                    isActive={pathname === '/dashboard'}
                />
                <NavItem
                    href="/patients"
                    icon={<Users size={20} />}
                    label="Pacientes"
                    isActive={pathname === '/patients'}
                />
                <NavItem
                    href="#"
                    icon={<CalendarDays size={20} />}
                    label="Agenda"
                    isActive={false}
                />
                <NavItem
                    href="/diet-plans"
                    icon={<Utensils size={20} />}
                    label="Plano Alimentar"
                    isActive={pathname === '/diet-plans'}
                />
                <NavItem
                    href="#"
                    icon={<MessageSquare size={20} />}
                    label="Chat"
                    isActive={false}
                />
                <NavItem
                    href="/settings/branding"
                    icon={<Settings size={20} />}
                    label="Configurações"
                    isActive={pathname.startsWith('/settings')}
                />
            </nav>

            {/* User Footer */}
            <div className="p-4 border-t border-gray-800/50">
                <button
                    onClick={() => signOut()}
                    className="w-full bg-sidebar-surface p-3 rounded-xl flex items-center gap-3 border border-gray-700/50 hover:border-gray-600 transition-colors cursor-pointer group text-left"
                >
                    <div
                        className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg"
                        style={{
                            backgroundColor: branding.primaryColor,
                            boxShadow: `0 10px 15px -3px ${branding.primaryColor}33`
                        }}
                    >
                        JR
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-semibold text-white truncate">jreisjunior2019</p>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Plano Pro</p>
                    </div>
                    <LogOut size={18} className="text-gray-500 group-hover:text-red-400 transition-colors" />
                </button>
            </div>
        </aside>
    );
}

function NavItem({
    href,
    icon,
    label,
    isActive
}: {
    href: string;
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
}) {
    const { branding } = useTenantTheme();

    if (isActive) {
        return (
            <Link
                href={href}
                className="flex items-center gap-3 px-4 py-3 bg-white/5 text-white rounded-xl shadow-sm border border-white/5 transition-all group relative overflow-hidden"
            >
                <div
                    className="absolute left-0 top-0 h-full w-1 rounded-r-full"
                    style={{ backgroundColor: branding.primaryColor }}
                />
                <span style={{ color: branding.primaryColor }}>{icon}</span>
                <span className="font-medium">{label}</span>
            </Link>
        );
    }

    return (
        <Link
            href={href}
            className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 hover:text-gray-200 text-gray-400 rounded-xl transition-colors"
        >
            {icon}
            <span className="font-medium">{label}</span>
        </Link>
    );
}
