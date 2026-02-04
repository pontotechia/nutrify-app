'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

// ============================================
// Types
// ============================================

export interface TenantBranding {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string | null;
}

interface TenantThemeContextValue {
    branding: TenantBranding;
    updateBranding: (branding: Partial<TenantBranding>) => void;
}

// ============================================
// Default Branding (Nutrify)
// ============================================

const DEFAULT_BRANDING: TenantBranding = {
    id: 'default',
    name: 'Nutrify',
    slug: 'nutrify',
    primaryColor: '#10B981',
    secondaryColor: '#3B82F6',
    logoUrl: null,
};

// ============================================
// Context
// ============================================

const TenantThemeContext = createContext<TenantThemeContextValue | null>(null);

// ============================================
// Helper Functions
// ============================================

/**
 * Ajusta a luminosidade de uma cor hex
 * @param hex - Cor em formato hex (#RRGGBB)
 * @param amount - Valor para ajustar (-100 a 100, negativo escurece)
 */
function adjustColor(hex: string, amount: number): string {
    // Remove # se presente
    const color = hex.replace('#', '');

    // Converte para RGB
    let r = parseInt(color.substring(0, 2), 16);
    let g = parseInt(color.substring(2, 4), 16);
    let b = parseInt(color.substring(4, 6), 16);

    // Ajusta cada componente
    r = Math.max(0, Math.min(255, r + amount));
    g = Math.max(0, Math.min(255, g + amount));
    b = Math.max(0, Math.min(255, b + amount));

    // Converte de volta para hex
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Determina se uma cor é clara ou escura
 */
function isLightColor(hex: string): boolean {
    const color = hex.replace('#', '');
    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
}

/**
 * Aplica as cores do tema ao DOM via CSS Variables
 */
function applyThemeToDOM(branding: TenantBranding): void {
    const root = document.documentElement;

    // Cores primárias
    root.style.setProperty('--tenant-primary', branding.primaryColor);
    root.style.setProperty('--tenant-primary-hover', adjustColor(branding.primaryColor, -20));
    root.style.setProperty('--tenant-primary-light', adjustColor(branding.primaryColor, 40));
    root.style.setProperty('--tenant-primary-dark', adjustColor(branding.primaryColor, -40));

    // Cores secundárias
    root.style.setProperty('--tenant-secondary', branding.secondaryColor);
    root.style.setProperty('--tenant-secondary-hover', adjustColor(branding.secondaryColor, -20));
    root.style.setProperty('--tenant-secondary-light', adjustColor(branding.secondaryColor, 40));
    root.style.setProperty('--tenant-secondary-dark', adjustColor(branding.secondaryColor, -40));

    // Cor de texto sobre a primária (baseado na luminosidade)
    const primaryTextColor = isLightColor(branding.primaryColor) ? '#0d1c12' : '#ffffff';
    root.style.setProperty('--tenant-primary-foreground', primaryTextColor);

    // Cor de texto sobre a secundária
    const secondaryTextColor = isLightColor(branding.secondaryColor) ? '#0d1c12' : '#ffffff';
    root.style.setProperty('--tenant-secondary-foreground', secondaryTextColor);

    // Nome e logo (para componentes que precisam)
    root.style.setProperty('--tenant-name', `"${branding.name}"`);
}

// ============================================
// Provider Component
// ============================================

interface TenantThemeProviderProps {
    children: React.ReactNode;
    initialBranding?: TenantBranding;
}

export function TenantThemeProvider({
    children,
    initialBranding
}: TenantThemeProviderProps) {
    const [branding, setBranding] = useState<TenantBranding>(
        initialBranding || DEFAULT_BRANDING
    );

    // Aplica o tema ao DOM quando o branding muda
    useEffect(() => {
        applyThemeToDOM(branding);
    }, [branding]);

    // Função para atualizar o branding (estabilizada com useCallback)
    const updateBranding = React.useCallback((updates: Partial<TenantBranding>) => {
        setBranding(prev => ({
            ...prev,
            ...updates,
        }));
    }, []);

    // Valor do contexto memorizado para evitar re-renders desnecessários
    const contextValue = React.useMemo(() => ({
        branding,
        updateBranding
    }), [branding, updateBranding]);

    return (
        <TenantThemeContext.Provider value={contextValue}>
            {children}
        </TenantThemeContext.Provider>
    );
}

// ============================================
// Hook
// ============================================

export function useTenantTheme(): TenantThemeContextValue {
    const context = useContext(TenantThemeContext);

    if (!context) {
        throw new Error('useTenantTheme must be used within a TenantThemeProvider');
    }

    return context;
}

// ============================================
// Exports
// ============================================

export { DEFAULT_BRANDING, adjustColor, isLightColor, applyThemeToDOM };
