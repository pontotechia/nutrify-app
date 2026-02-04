'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Send, Loader2, ArrowLeft } from 'lucide-react';
import { resetPassword } from '@/app/auth/actions';

// SVG do logo Nutrify
const NutrifyLogo = ({ className = "w-8 h-8" }: { className?: string }) => (
    <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" />
    </svg>
);

export default function ForgotPasswordPage() {
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        setError(null);
        setSuccess(null);

        const result = await resetPassword(formData);

        if (result?.error) {
            setError(result.error);
        } else if (result?.success) {
            setSuccess(result.success);
        }

        setLoading(false);
    }

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-[#11211d] overflow-hidden text-white font-sans selection:bg-[#19e6b3] selection:text-[#11211d]">

            {/* Background Elements */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-[#0b1412] via-[#11221e]/90 to-[#0b1412] z-10" />
                <div className="absolute top-[-20%] left-[20%] w-96 h-96 bg-[#19e6b3]/15 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#19e6b3]/10 rounded-full blur-[120px]" />
                <div
                    className="absolute inset-0 opacity-30 mix-blend-overlay z-0"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=2000&auto=format&fit=crop')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                />
            </div>

            {/* Glass Card */}
            <div className="relative z-20 w-full max-w-[480px] glass-panel p-8 sm:p-10 animate-fade-in backdrop-blur-xl bg-[#11221e]/60 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-2xl">

                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="text-[#19e6b3] mb-4">
                        <NutrifyLogo className="w-10 h-10" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Redefinir Senha</h1>
                    <p className="text-gray-400 text-sm text-center max-w-xs">
                        Digite seu e-mail e enviaremos um link para redefinir sua senha.
                    </p>
                </div>

                {/* Form */}
                <form action={handleSubmit} className="flex flex-col gap-5">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm text-center">
                            {success}
                        </div>
                    )}

                    {/* Email Input */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-300 ml-1 uppercase tracking-wide">E-mail Profissional</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#19e6b3] transition-colors">
                                <Mail className="w-5 h-5" />
                            </div>
                            <input
                                name="email"
                                type="email"
                                required
                                className="glass-input w-full h-12 rounded-lg pl-10 pr-4 placeholder-gray-500 focus:bg-[#19e6b3]/5 focus:border-[#19e6b3] focus:ring-0 focus:shadow-[0_0_15px_rgba(25,230,179,0.2)] outline-none"
                                placeholder="exemplo@clinica.com.br"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 mt-2 rounded-lg text-sm font-bold text-[#11211d] bg-[#19e6b3] hover:bg-[#3bfbd1] hover:shadow-[0_0_20px_rgba(25,230,179,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Enviar Link
                                <Send className="w-4 h-4" />
                            </>
                        )}
                    </button>

                    {/* Back to Login */}
                    <Link
                        href="/login"
                        className="flex items-center justify-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors mt-4 bg-white/5 py-3 rounded-lg border border-transparent hover:border-white/10"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Voltar para Login
                    </Link>
                </form>
            </div>
        </div>
    );
}
