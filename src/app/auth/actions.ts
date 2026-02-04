'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Função auxiliar para tradução de erros
function translateAuthError(errorMessage: string): string {
    const error = errorMessage.toLowerCase();

    if (error.includes('invalid login credentials')) return 'Email ou senha incorretos.';
    if (error.includes('user not found')) return 'Usuário não encontrado.';
    if (error.includes('email not confirmed')) return 'Email não confirmado. Verifique sua caixa de entrada.';
    if (error.includes('password should be at least')) return 'A senha deve ter pelo menos 6 caracteres.';
    if (error.includes('missing email')) return 'Por favor, digite seu email.';
    if (error.includes('already registered')) return 'Este email já está cadastrado.';
    if (error.includes('weak password')) return 'Senha muito fraca. Use letras, números e símbolos.';
    if (error.includes('invalid email')) return 'Email inválido.';

    // Fallback genérico melhorado
    return `Erro de autenticação: ${errorMessage}`;
}

export async function signUp(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const fullName = formData.get('fullName') as string;

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
            },
            emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
        },
    });

    if (error) {
        return { error: translateAuthError(error.message) };
    }

    revalidatePath('/', 'layout');
    return { success: 'Verifique seu email para confirmar o cadastro!' };
}

export async function signIn(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: translateAuthError(error.message) };
    }

    revalidatePath('/', 'layout');
    redirect('/dashboard');
}

export async function signOut() {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
        return { error: translateAuthError(error.message) };
    }

    revalidatePath('/', 'layout');
    redirect('/');
}

export async function resetPassword(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get('email') as string;

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback?next=/reset-password`,
    });

    if (error) {
        return { error: translateAuthError(error.message) };
    }

    return { success: 'Verifique seu email para redefinir a senha!' };
}

export async function updatePassword(formData: FormData) {
    const supabase = await createClient();

    const password = formData.get('password') as string;

    const { error } = await supabase.auth.updateUser({
        password,
    });

    if (error) {
        return { error: translateAuthError(error.message) };
    }

    revalidatePath('/', 'layout');
    redirect('/dashboard');
}
