'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { signIn } from '@/app/auth/actions';

export default function LoginPage() {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        setError(null);
        const result = await signIn(formData);

        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    return (
        // MUDANÇA: overflow-hidden removido, adicionado overflow-y-auto e py-10 para garantir espaço
        <div
            className="relative min-h-screen w-full flex items-center justify-center p-4 py-10 font-sans overflow-y-auto"
            style={{
                fontFamily: "'Inter', sans-serif",
                backgroundColor: '#11211d',
                color: 'white'
            }}
        >
            {/* Background Elements */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute inset-0"
                    style={{
                        background: 'linear-gradient(to bottom right, #0b1412, rgba(17, 34, 30, 0.9), #0b1412)'
                    }}
                />
                <div
                    className="absolute rounded-full"
                    style={{
                        top: '-10%',
                        left: '-5%',
                        width: '384px',
                        height: '384px',
                        backgroundColor: 'rgba(25, 230, 179, 0.2)',
                        filter: 'blur(100px)'
                    }}
                />
                <div
                    className="absolute rounded-full"
                    style={{
                        bottom: '-10%',
                        right: '-5%',
                        width: '500px',
                        height: '500px',
                        backgroundColor: 'rgba(25, 230, 179, 0.1)',
                        filter: 'blur(120px)'
                    }}
                />
            </div>

            {/* Central Glass Card */}
            <div
                className="relative z-10 w-full max-w-[520px] flex flex-col"
                style={{
                    background: 'rgba(17, 34, 30, 0.6)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                    padding: '40px'
                }}
            >
                {/* Header Section */}
                <div className="flex flex-col items-center mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div style={{ width: '32px', height: '32px', color: '#19e6b3' }}>
                            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" fill="currentColor"></path>
                            </svg>
                        </div>
                        <h1
                            className="font-bold tracking-tight"
                            style={{ fontSize: '24px', color: 'white' }}
                        >
                            Nutrify
                        </h1>
                    </div>
                    <p
                        className="font-medium uppercase"
                        style={{
                            color: '#9ca3af',
                            fontSize: '14px',
                            letterSpacing: '0.05em'
                        }}
                    >
                        A sua Plataforma de Nutrição
                    </p>
                </div>

                {/* Auth Toggle */}
                <div
                    className="flex mb-8 relative"
                    style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.2)',
                        padding: '4px',
                        borderRadius: '12px'
                    }}
                >
                    <div
                        className="flex-1 text-center relative z-10"
                        style={{
                            padding: '10px 0',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 700,
                            color: '#11211d',
                            backgroundColor: '#19e6b3',
                            boxShadow: '0 0 15px rgba(25, 230, 179, 0.3)'
                        }}
                    >
                        Entrar
                    </div>
                    <Link
                        href="/register"
                        className="flex-1 text-center relative z-10"
                        style={{
                            padding: '10px 0',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#9ca3af',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Cadastrar
                    </Link>
                </div>

                {/* Form Content */}
                <form action={handleSubmit}>
                    {error && (
                        <div
                            className="mb-5 p-3 rounded-lg text-sm text-center"
                            style={{
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                color: '#f87171'
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col gap-5">
                        {/* Email */}
                        <div style={{ marginBottom: '6px' }}>
                            <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>
                                E-mail Profissional
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}>
                                    <Mail size={20} />
                                </div>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="exemplo@clinica.com.br"
                                    required
                                    style={{
                                        width: '100%',
                                        height: '48px',
                                        padding: '0 16px 0 40px',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        color: 'white',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)';
                                        e.target.style.borderColor = '#19e6b3';
                                        e.target.style.boxShadow = '0 0 15px rgba(25, 230, 179, 0.2)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                                        e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div style={{ marginBottom: '6px' }}>
                            <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>
                                Senha
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}>
                                    <Lock size={20} />
                                </div>
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    required
                                    style={{
                                        width: '100%',
                                        height: '48px',
                                        padding: '0 40px 0 40px',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        color: 'white',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)';
                                        e.target.style.borderColor = '#19e6b3';
                                        e.target.style.boxShadow = '0 0 15px rgba(25, 230, 179, 0.2)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                                        e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center cursor-pointer"
                                    style={{ paddingRight: '12px', color: '#6b7280' }}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* Remember & Forgot */}
                        <div className="flex items-center justify-between" style={{ marginTop: '8px' }}>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="sr-only"
                                />
                                <div
                                    className="flex items-center justify-center"
                                    style={{
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '4px',
                                        border: rememberMe ? 'none' : '1px solid #4b5563',
                                        backgroundColor: rememberMe ? '#19e6b3' : 'rgba(255, 255, 255, 0.05)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {rememberMe && (
                                        <svg className="w-3 h-3" fill="none" stroke="#11211d" viewBox="0 0 24 24">
                                            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                                        </svg>
                                    )}
                                </div>
                                <span style={{ fontSize: '14px', color: '#9ca3af' }}>Lembrar-me</span>
                            </label>

                            <Link href="/forgot-password" style={{ fontSize: '14px', fontWeight: 600, color: '#19e6b3' }}>
                                Esqueceu a senha?
                            </Link>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2"
                            style={{
                                height: '48px',
                                padding: '0 16px',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: 700,
                                color: '#11211d',
                                backgroundColor: '#19e6b3',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.6 : 1,
                                transition: 'all 0.2s ease',
                                boxShadow: '0 0 20px rgba(25, 230, 179, 0.4)'
                            }}
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Entrar
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </div>
                </form>

                {/* Footer */}
                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280' }}>
                        Confiado por mais de 5.000 Nutricionistas em todo o mundo
                    </p>
                </div>
            </div>
        </div>
    );
}