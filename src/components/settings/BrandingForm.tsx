'use client';

import React, { useState } from 'react';
import { Upload, Save, Palette, BadgeCheck } from 'lucide-react';
import { SidebarPreview } from '@/components/settings/SidebarPreview';
import { ColorSwatches } from '@/components/settings/ColorSwatches';
import { TenantBranding, updateTenantBranding, uploadTenantLogo, removeTenantLogo } from '@/app/(dashboard)/settings/branding/actions';
import { useTenantTheme } from '@/providers/TenantThemeProvider';
import { toast } from 'sonner';

// Cores predefinidas para cor primária
const PRIMARY_COLORS = [
    { hex: '#10B981', name: 'Nutrify Green' },
    { hex: '#3b82f6', name: 'Blue' },
    { hex: '#a855f7', name: 'Purple' },
    { hex: '#ef4444', name: 'Red' },
    { hex: '#f97316', name: 'Orange' },
    { hex: '#06b6d4', name: 'Cyan' },
];

// Cores predefinidas para cor secundária
const SECONDARY_COLORS = [
    { hex: '#0f172a', name: 'Slate 900' },
    { hex: '#334155', name: 'Slate 700' },
    { hex: '#475569', name: 'Slate 600' },
    { hex: '#64748b', name: 'Slate 500' },
    { hex: '#94a3b8', name: 'Slate 400' },
    { hex: '#e2e8f0', name: 'Slate 200' },
];

interface BrandingFormProps {
    initialData: TenantBranding;
}

export function BrandingForm({ initialData }: BrandingFormProps) {
    // Hooks
    const { updateBranding: updateContextBranding } = useTenantTheme();

    // Estado do formulário
    const [clinicName, setClinicName] = useState(initialData.name);
    const [primaryColor, setPrimaryColor] = useState(initialData.primaryColor);
    const [secondaryColor, setSecondaryColor] = useState(initialData.secondaryColor);
    const [logoUrl, setLogoUrl] = useState<string | null>(initialData.logoUrl);

    // Estados de loading
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Efeito para atualizar o contexto (preview global instantâneo)
    React.useEffect(() => {
        updateContextBranding({
            name: clinicName,
            primaryColor,
            secondaryColor,
            logoUrl
        });
    }, [clinicName, primaryColor, secondaryColor, logoUrl, updateContextBranding]);

    // Handler para salvar alterações (Nome e Cores)
    const handleSave = async () => {
        if (!clinicName.trim()) {
            toast.error('O nome da clínica é obrigatório');
            return;
        }

        setIsSaving(true);
        try {
            const result = await updateTenantBranding({
                name: clinicName,
                primaryColor,
                secondaryColor,
            });

            if (result.error) {
                toast.error(result.error);
            } else {
                toast.success('Configurações de marca atualizadas!');
            }
        } catch (error) {
            toast.error('Erro ao salvar alterações');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    // Handler para upload de logo
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            // Preview imediato
            const localUrl = URL.createObjectURL(file);
            setLogoUrl(localUrl);

            const formData = new FormData();
            formData.append('logo', file);

            const result = await uploadTenantLogo(formData);

            if (result.error) {
                toast.error(result.error);
                // Reverte preview em caso de erro
                setLogoUrl(initialData.logoUrl);
            } else {
                toast.success('Logo atualizado com sucesso!');
                setLogoUrl(result.url); // Atualiza com a URL permanente
            }
        } catch (error) {
            toast.error('Erro no upload do logo');
            console.error(error);
            setLogoUrl(initialData.logoUrl);
        } finally {
            setIsUploading(false);
        }
    };

    // Handler para remover logo
    const handleRemoveLogo = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Tem certeza que deseja remover o logo?')) return;

        setIsUploading(true);
        try {
            const result = await removeTenantLogo();

            if (result.error) {
                toast.error(result.error);
            } else {
                toast.success('Logo removido!');
                setLogoUrl(null);
            }
        } catch (error) {
            toast.error('Erro ao remover logo');
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleCancel = () => {
        // Reverte para dados iniciais
        setClinicName(initialData.name);
        setPrimaryColor(initialData.primaryColor);
        setSecondaryColor(initialData.secondaryColor);
        setLogoUrl(initialData.logoUrl);
        toast.info('Alterações descartadas');
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8 xl:gap-12">
            {/* Left Column: Form (60%) */}
            <div className="w-full lg:w-3/5 flex flex-col gap-8">
                {/* Card: Identidade Visual */}
                <section className="bg-white rounded-2xl border border-gray-200 p-6 lg:p-8 shadow-sm">
                    <h3 className="text-gray-900 text-xl font-bold mb-6 flex items-center gap-2">
                        <BadgeCheck className="text-primary" size={24} />
                        Identidade Visual
                    </h3>
                    <div className="flex flex-col gap-6">
                        {/* Nome da Clínica */}
                        <label className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-gray-700">
                                Nome da Clínica
                            </span>
                            <input
                                type="text"
                                value={clinicName}
                                onChange={(e) => setClinicName(e.target.value)}
                                placeholder="Digite o nome da sua clínica"
                                className="w-full rounded-xl border-gray-200 bg-gray-50 focus:border-primary focus:ring-primary px-4 py-3 text-base outline-none transition-all"
                            />
                        </label>

                        {/* Upload de Logo */}
                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-gray-700">
                                Logotipo da Clínica
                            </span>
                            <label
                                htmlFor="logo-upload"
                                className={`relative group flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 transition-colors hover:border-primary/50 hover:bg-primary/5 cursor-pointer ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                            >
                                {isUploading ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
                                        <p className="text-sm text-gray-500">Enviando...</p>
                                    </div>
                                ) : logoUrl ? (
                                    <div className="relative">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={logoUrl}
                                            alt="Logo"
                                            className="max-h-20 object-contain"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleRemoveLogo}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 z-10"
                                            title="Remover Logo"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="size-12 rounded-full bg-white shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Upload size={24} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-gray-900 font-medium">
                                                Clique para fazer upload ou arraste e solte
                                            </p>
                                            <p className="text-gray-400 text-sm mt-1">
                                                SVG, PNG, JPG (max. 500KB)
                                            </p>
                                        </div>
                                    </>
                                )}
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/svg+xml"
                                    className="hidden"
                                    id="logo-upload"
                                    onChange={handleLogoUpload}
                                    disabled={isUploading}
                                />
                            </label>
                        </div>
                    </div>
                </section>

                {/* Card: Paleta de Cores */}
                <section className="bg-white rounded-2xl border border-gray-200 p-6 lg:p-8 shadow-sm">
                    <h3 className="text-gray-900 text-xl font-bold mb-6 flex items-center gap-2">
                        <Palette className="text-primary" size={24} />
                        Paleta de Cores
                    </h3>
                    <div className="flex flex-col gap-8">
                        {/* Cor Primária */}
                        <ColorSwatches
                            label="Cor Primária"
                            colors={PRIMARY_COLORS}
                            selectedColor={primaryColor}
                            onColorChange={setPrimaryColor}
                        />

                        <hr className="border-gray-100" />

                        {/* Cor Secundária */}
                        <ColorSwatches
                            label="Cor Secundária"
                            colors={SECONDARY_COLORS}
                            selectedColor={secondaryColor}
                            onColorChange={setSecondaryColor}
                        />
                    </div>
                </section>

                {/* Actions */}
                <div className="flex items-center gap-4 pt-4">
                    <button
                        onClick={handleSave}
                        disabled={isSaving || isUploading}
                        className="flex-1 sm:flex-none h-12 px-8 bg-primary hover:bg-primary/90 text-gray-900 text-base font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-900 border-t-transparent" />
                                Salvando...
                            </>
                        ) : (
                            <>
                                <Save size={20} />
                                Salvar Alterações
                            </>
                        )}
                    </button>
                    <button
                        onClick={handleCancel}
                        disabled={isSaving || isUploading}
                        className="flex-1 sm:flex-none h-12 px-8 bg-transparent hover:bg-gray-100 text-gray-500 text-base font-bold rounded-xl transition-all disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                </div>
            </div>

            {/* Right Column: Preview (40%) */}
            <aside className="w-full lg:w-2/5 hidden lg:block sticky top-24 h-[calc(100vh-8rem)]">
                <div className="h-full w-full flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider">
                            Preview ao Vivo
                        </h3>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                            Desktop
                        </span>
                    </div>

                    {/* Fake Browser */}
                    <SidebarPreview
                        clinicName={clinicName}
                        primaryColor={primaryColor}
                        secondaryColor={secondaryColor}
                        logoUrl={logoUrl}
                    />
                </div>
            </aside>
        </div>
    );
}
