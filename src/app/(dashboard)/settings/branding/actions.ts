'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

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

// Cores padrão do Nutrify
const DEFAULT_BRANDING: Omit<TenantBranding, 'id' | 'name' | 'slug'> = {
    primaryColor: '#10B981',
    secondaryColor: '#3B82F6',
    logoUrl: null,
};

// ============================================
// Server Actions
// ============================================

/**
 * Busca as configurações de branding do tenant do usuário atual
 * Fluxo: user → profile → tenant
 */
export async function getTenantBranding(): Promise<{
    data: TenantBranding | null;
    error: string | null
}> {
    try {
        const supabase = await createClient();

        // Verifica se o usuário está autenticado
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return { data: null, error: 'Usuário não autenticado' };
        }

        // Busca o profile do usuário com o tenant
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select(`
                tenant_id,
                tenants (
                    id,
                    name,
                    slug,
                    primary_color,
                    secondary_color,
                    logo_url
                )
            `)
            .eq('id', user.id)
            .single();

        if (profileError) {
            console.error('Erro ao buscar profile:', profileError);
            return { data: null, error: 'Erro ao buscar perfil do usuário' };
        }

        if (!profile?.tenants) {
            // Retorna branding padrão se não houver tenant
            return {
                data: {
                    id: 'default',
                    name: 'Nutrify',
                    slug: 'nutrify',
                    ...DEFAULT_BRANDING,
                },
                error: null
            };
        }

        // Mapeia os campos snake_case para camelCase
        const tenant = profile.tenants as {
            id: string;
            name: string;
            slug: string;
            primary_color: string;
            secondary_color: string;
            logo_url: string | null;
        };

        return {
            data: {
                id: tenant.id,
                name: tenant.name,
                slug: tenant.slug,
                primaryColor: tenant.primary_color || DEFAULT_BRANDING.primaryColor,
                secondaryColor: tenant.secondary_color || DEFAULT_BRANDING.secondaryColor,
                logoUrl: tenant.logo_url,
            },
            error: null,
        };
    } catch (error) {
        console.error('Erro inesperado em getTenantBranding:', error);
        return { data: null, error: 'Erro interno do servidor' };
    }
}

/**
 * Atualiza as configurações de branding do tenant
 * Requer permissão: owner ou admin do tenant
 */
export async function updateTenantBranding(branding: {
    name: string;
    primaryColor: string;
    secondaryColor: string;
}): Promise<{ success: boolean; error: string | null }> {
    try {
        const supabase = await createClient();

        // Verifica se o usuário está autenticado
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return { success: false, error: 'Usuário não autenticado' };
        }

        // Busca o profile e verifica permissões
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('tenant_id, role')
            .eq('id', user.id)
            .single();

        if (profileError || !profile?.tenant_id) {
            return { success: false, error: 'Perfil não encontrado ou sem tenant' };
        }

        // Verifica se tem permissão (owner ou admin)
        if (!['owner', 'admin'].includes(profile.role || '')) {
            return { success: false, error: 'Sem permissão para editar configurações de marca' };
        }

        // Validação básica das cores
        const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
        if (!hexColorRegex.test(branding.primaryColor) || !hexColorRegex.test(branding.secondaryColor)) {
            return { success: false, error: 'Cores inválidas. Use formato hexadecimal (#RRGGBB)' };
        }

        // Atualiza o tenant
        const { error: updateError } = await supabase
            .from('tenants')
            .update({
                name: branding.name.trim().slice(0, 100), // Limita a 100 caracteres
                primary_color: branding.primaryColor,
                secondary_color: branding.secondaryColor,
            })
            .eq('id', profile.tenant_id);

        if (updateError) {
            console.error('Erro ao atualizar tenant:', updateError);
            return { success: false, error: 'Erro ao salvar configurações' };
        }

        // Revalida o cache
        revalidatePath('/settings/branding');
        revalidatePath('/', 'layout');

        return { success: true, error: null };
    } catch (error) {
        console.error('Erro inesperado em updateTenantBranding:', error);
        return { success: false, error: 'Erro interno do servidor' };
    }
}

/**
 * Faz upload do logo do tenant para o Supabase Storage
 * Retorna a URL pública do logo
 */
export async function uploadTenantLogo(formData: FormData): Promise<{
    url: string | null;
    error: string | null
}> {
    try {
        const supabase = await createClient();

        // Verifica se o usuário está autenticado
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return { url: null, error: 'Usuário não autenticado' };
        }

        // Busca o profile e verifica permissões
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('tenant_id, role')
            .eq('id', user.id)
            .single();

        if (profileError || !profile?.tenant_id) {
            return { url: null, error: 'Perfil não encontrado ou sem tenant' };
        }

        // Verifica se tem permissão
        if (!['owner', 'admin'].includes(profile.role || '')) {
            return { url: null, error: 'Sem permissão para fazer upload de logo' };
        }

        // Obtém o arquivo do FormData
        const file = formData.get('logo') as File;
        if (!file) {
            return { url: null, error: 'Nenhum arquivo enviado' };
        }

        // Validações do arquivo
        const allowedTypes = ['image/png', 'image/jpeg', 'image/svg+xml'];
        if (!allowedTypes.includes(file.type)) {
            return { url: null, error: 'Tipo de arquivo não permitido. Use PNG, JPG ou SVG.' };
        }

        const maxSize = 500 * 1024; // 500KB
        if (file.size > maxSize) {
            return { url: null, error: 'Arquivo muito grande. Máximo 500KB.' };
        }

        // Gera nome único para o arquivo
        const extension = file.name.split('.').pop();
        const filename = `${profile.tenant_id}/logo-${Date.now()}.${extension}`;

        // Faz upload para o bucket 'logos'
        const { error: uploadError } = await supabase.storage
            .from('logos')
            .upload(filename, file, {
                cacheControl: '3600',
                upsert: true, // Sobrescreve se já existir
            });

        if (uploadError) {
            console.error('Erro no upload:', uploadError);
            return { url: null, error: 'Erro ao fazer upload do logo' };
        }

        // Obtém a URL pública
        const { data: publicUrl } = supabase.storage
            .from('logos')
            .getPublicUrl(filename);

        // Atualiza a URL do logo no tenant
        const { error: updateError } = await supabase
            .from('tenants')
            .update({ logo_url: publicUrl.publicUrl })
            .eq('id', profile.tenant_id);

        if (updateError) {
            console.error('Erro ao atualizar logo_url:', updateError);
            return { url: null, error: 'Logo salvo, mas erro ao atualizar registro' };
        }

        // Revalida o cache
        revalidatePath('/settings/branding');
        revalidatePath('/', 'layout');

        return { url: publicUrl.publicUrl, error: null };
    } catch (error) {
        console.error('Erro inesperado em uploadTenantLogo:', error);
        return { url: null, error: 'Erro interno do servidor' };
    }
}

/**
 * Remove o logo do tenant
 */
export async function removeTenantLogo(): Promise<{ success: boolean; error: string | null }> {
    try {
        const supabase = await createClient();

        // Verifica se o usuário está autenticado
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return { success: false, error: 'Usuário não autenticado' };
        }

        // Busca o profile e verifica permissões
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('tenant_id, role')
            .eq('id', user.id)
            .single();

        if (profileError || !profile?.tenant_id) {
            return { success: false, error: 'Perfil não encontrado ou sem tenant' };
        }

        // Verifica se tem permissão
        if (!['owner', 'admin'].includes(profile.role || '')) {
            return { success: false, error: 'Sem permissão para remover logo' };
        }

        // Remove a URL do logo no tenant (não remove do storage por segurança)
        const { error: updateError } = await supabase
            .from('tenants')
            .update({ logo_url: null })
            .eq('id', profile.tenant_id);

        if (updateError) {
            console.error('Erro ao remover logo_url:', updateError);
            return { success: false, error: 'Erro ao remover logo' };
        }

        // Revalida o cache
        revalidatePath('/settings/branding');
        revalidatePath('/', 'layout');

        return { success: true, error: null };
    } catch (error) {
        console.error('Erro inesperado em removeTenantLogo:', error);
        return { success: false, error: 'Erro interno do servidor' };
    }
}
