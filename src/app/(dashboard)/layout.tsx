import React from 'react';
import { getTenantBranding } from '@/app/(dashboard)/settings/branding/actions';
import { TenantThemeProvider } from '@/providers/TenantThemeProvider';
import { DashboardLayoutClient } from './layout-client';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Busca os dados de branding do tenant no servidor
    const { data: branding } = await getTenantBranding();

    return (
        <TenantThemeProvider initialBranding={branding || undefined}>
            <DashboardLayoutClient>
                {children}
            </DashboardLayoutClient>
        </TenantThemeProvider>
    );
}
