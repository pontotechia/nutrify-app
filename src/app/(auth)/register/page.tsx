'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Building2, Loader2, Award, Briefcase, Check } from 'lucide-react';
import { signUp } from '@/app/auth/actions';

export default function RegisterPage() {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        clinic: '',
        password: '',
        crn: '',
        specialty: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const nextStep = () => setCurrentStep(prev => prev + 1);
    const prevStep = () => setCurrentStep(prev => prev - 1);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!acceptTerms) {
            setError('Você precisa aceitar os termos para continuar');
            return;
        }

        setLoading(true);
        setError(null);

        // Simulação de FormData para a server action
        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => data.append(key, value));

        const result = await signUp(data);

        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    return (
        // MUDANÇA: Adicionado overflow-y-auto e removido overflow-hidden para evitar achatamento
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
                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div style={{ width: '32px', height: '32px', color: '#19e6b3' }}>
                            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" fill="currentColor"></path>
                            </svg>
                        </div>
                        <h1 className="font-bold tracking-tight" style={{ fontSize: '24px', color: 'white' }}>Nutrify</h1>
                    </div>
                    <p className="font-medium uppercase" style={{ color: '#9ca3af', fontSize: '14px', letterSpacing: '0.05em' }}>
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
                    <Link
                        href="/login"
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
                        Entrar
                    </Link>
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
                        Cadastrar
                    </div>
                </div>

                {/* Steps */}
                <div className="flex items-center justify-center mb-8 gap-3">
                    {[1, 2, 3].map((step) => (
                        <div key={step} className="flex items-center gap-3">
                            <div
                                className="flex items-center justify-center"
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    backgroundColor: currentStep >= step ? '#19e6b3' : 'rgba(255, 255, 255, 0.1)',
                                    color: currentStep >= step ? '#11211d' : '#6b7280',
                                    border: currentStep >= step ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {step}
                            </div>
                            {step < 3 && (
                                <div style={{ width: '40px', height: '2px', backgroundColor: currentStep > step ? '#19e6b3' : 'rgba(255, 255, 255, 0.2)' }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    {error && (
                        <div style={{ marginBottom: '20px', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171', fontSize: '14px', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col gap-5">
                        {currentStep === 1 && (
                            <>
                                {/* Name */}
                                <div>
                                    <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>Nome Completo</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}><User size={20} /></div>
                                        <input name="name" type="text" placeholder="Dr. Ana Silva" value={formData.name} onChange={handleChange} required
                                            style={{ width: '100%', height: '48px', padding: '0 16px 0 40px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                            onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                        />
                                    </div>
                                </div>
                                {/* Email */}
                                <div>
                                    <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>E-mail Profissional</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}><Mail size={20} /></div>
                                        <input name="email" type="email" placeholder="exemplo@clinica.com.br" value={formData.email} onChange={handleChange} required
                                            style={{ width: '100%', height: '48px', padding: '0 16px 0 40px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                            onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                        />
                                    </div>
                                </div>
                                {/* Password */}
                                <div>
                                    <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>Criar Senha</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}><Lock size={20} /></div>
                                        <input name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={formData.password} onChange={handleChange} required
                                            style={{ width: '100%', height: '48px', padding: '0 40px 0 40px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                            onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center cursor-pointer" style={{ paddingRight: '12px', color: '#6b7280' }}>
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}

                        {currentStep === 2 && (
                            <>
                                {/* CRN */}
                                <div>
                                    <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>Registro CRN</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}><Award size={20} /></div>
                                        <input name="crn" type="text" placeholder="00000/P" value={formData.crn} onChange={handleChange}
                                            style={{ width: '100%', height: '48px', padding: '0 16px 0 40px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                            onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                        />
                                    </div>
                                </div>
                                {/* Specialty */}
                                <div>
                                    <label className="block uppercase font-semibold mb-1.5 ml-1" style={{ fontSize: '12px', color: '#d1d5db', letterSpacing: '0.05em' }}>Especialidade</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none" style={{ paddingLeft: '12px', color: '#9ca3af' }}><Briefcase size={20} /></div>
                                        <input name="specialty" type="text" placeholder="Nutrição Esportiva" value={formData.specialty} onChange={handleChange}
                                            style={{ width: '100%', height: '48px', padding: '0 16px 0 40px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                            onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                            onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {currentStep === 3 && (
                            <>
                                <div className="text-center py-4">
                                    <h3 style={{ color: 'white', fontWeight: 500, marginBottom: '8px' }}>Pronto para começar?</h3>
                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>Sua plataforma de nutrição está quase pronta.</p>
                                    <input name="clinic" type="text" placeholder="Nome da Clínica (Opcional)" value={formData.clinic} onChange={handleChange}
                                        style={{ width: '100%', height: '48px', padding: '0 16px', borderRadius: '8px', fontSize: '14px', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.2)', outline: 'none', transition: 'all 0.3s ease' }}
                                        onFocus={(e) => { e.target.style.borderColor = '#19e6b3'; e.target.style.backgroundColor = 'rgba(25, 230, 179, 0.05)'; }}
                                        onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'; e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'; }}
                                    />
                                </div>
                                {/* Terms */}
                                <label className="flex items-center gap-3 cursor-pointer mt-4">
                                    <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="sr-only" />
                                    <div style={{ width: '20px', height: '20px', borderRadius: '4px', border: acceptTerms ? 'none' : '1px solid #4b5563', backgroundColor: acceptTerms ? '#19e6b3' : 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {acceptTerms && <Check size={14} color="#11211d" strokeWidth={3} />}
                                    </div>
                                    <span style={{ fontSize: '14px', color: '#9ca3af' }}>Eu concordo com os <span style={{ color: '#19e6b3' }}>Termos de Serviço</span></span>
                                </label>
                            </>
                        )}
                    </div>

                    {/* Actions */}
                    <div style={{ marginTop: '32px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', gap: '16px' }}>
                        {currentStep > 1 && (
                            <button type="button" onClick={prevStep} style={{ flex: 1, height: '48px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', color: '#9ca3af', backgroundColor: 'transparent', cursor: 'pointer', fontWeight: 600 }}>Voltar</button>
                        )}
                        {currentStep < 3 ? (
                            <button type="button" onClick={nextStep} style={{ flex: 2, height: '48px', borderRadius: '8px', backgroundColor: '#19e6b3', color: '#11211d', border: 'none', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                Próximo Passo <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button type="submit" disabled={loading || !acceptTerms} style={{ flex: 2, height: '48px', borderRadius: '8px', backgroundColor: '#19e6b3', color: '#11211d', border: 'none', cursor: (loading || !acceptTerms) ? 'not-allowed' : 'pointer', opacity: (loading || !acceptTerms) ? 0.6 : 1, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {loading ? <Loader2 className="animate-spin" /> : <>Criar Conta <ArrowRight size={18} /></>}
                            </button>
                        )}
                    </div>
                </form>

                {/* Footer */}
                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280' }}>Confiado por mais de 5.000 Nutricionistas em todo o mundo</p>
                </div>
            </div>
        </div>
    );
}