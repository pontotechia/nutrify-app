'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { Zap, Activity, Flag, PieChart, Save, RefreshCw, Info, CheckCircle } from 'lucide-react';
import type { Patient } from '@/types/database';
import { getNutritionalPlan, saveNutritionalPlan } from '@/app/patients/planning-actions';

// Utility: Calculate TMB using Harris-Benedict formula
function calculateTMB(weight: number, height: number, age: number, gender: 'M' | 'F'): number {
    if (gender === 'M') {
        return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
}

// Utility: Calculate grams from percentage and total calories
function calculateGramsFromPercentage(
    percentage: number,
    totalCalories: number,
    macroType: 'protein' | 'carb' | 'fat'
): number {
    const caloriesFromMacro = (percentage / 100) * totalCalories;
    const kcalPerGram = macroType === 'fat' ? 9 : 4;
    return Math.round(caloriesFromMacro / kcalPerGram);
}

// Activity factor options
const ACTIVITY_FACTORS = [
    { label: 'Sedentário', value: 1.2, description: 'x 1.2' },
    { label: 'Leve', value: 1.375, description: 'x 1.375' },
    { label: 'Moderado', value: 1.55, description: 'x 1.55' },
    { label: 'Intenso', value: 1.725, description: 'x 1.725' },
];

// Goal types
const GOAL_TYPES = [
    { label: 'Perder', value: 'lose' as const, adjustment: -500 },
    { label: 'Manter', value: 'maintain' as const, adjustment: 0 },
    { label: 'Ganhar', value: 'gain' as const, adjustment: 300 },
];

// Default macro distribution
const DEFAULT_MACROS = { protein: 30, carb: 45, fat: 25 };

interface PlanningTabProps {
    patient: Patient;
}

export default function PlanningTab({ patient }: PlanningTabProps) {
    const [isPending, startTransition] = useTransition();
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    // Calculate patient age
    const calculateAge = useCallback((birthDate: string): number => {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    }, []);

    const age = calculateAge(patient.birth_date);
    const weight = Number(patient.weight);
    const height = Number(patient.height);
    const gender = patient.gender as 'M' | 'F';

    // Calculate TMB
    const tmb = Math.round(calculateTMB(weight, height, age, gender));

    // State
    const [activityFactor, setActivityFactor] = useState(1.375);
    const [goalType, setGoalType] = useState<'lose' | 'maintain' | 'gain'>('maintain');
    const [caloricAdjustment, setCaloricAdjustment] = useState(0);
    const [macros, setMacros] = useState(DEFAULT_MACROS);

    // Derived calculations
    const tdee = Math.round(tmb * activityFactor);
    const goalAdjustment = GOAL_TYPES.find(g => g.value === goalType)?.adjustment || 0;
    const caloricGoal = tdee + goalAdjustment + caloricAdjustment;

    // Macro grams
    const proteinGrams = calculateGramsFromPercentage(macros.protein, caloricGoal, 'protein');
    const carbGrams = calculateGramsFromPercentage(macros.carb, caloricGoal, 'carb');
    const fatGrams = calculateGramsFromPercentage(macros.fat, caloricGoal, 'fat');

    // Macro validation
    const macroSum = macros.protein + macros.carb + macros.fat;
    const isMacroValid = Math.abs(macroSum - 100) < 0.5;

    // Load existing plan on mount
    useEffect(() => {
        async function loadPlan() {
            const result = await getNutritionalPlan(patient.id);
            if (result.success && result.data) {
                const plan = result.data;
                setActivityFactor(plan.activity_factor);
                setGoalType(plan.goal_type as 'lose' | 'maintain' | 'gain');
                // Calculate manual adjustment from total caloric goal
                const calculatedTdee = Math.round(plan.basal_metabolic_rate * plan.activity_factor);
                const planGoalAdjustment = plan.goal_type === 'lose' ? -500 : (plan.goal_type === 'gain' ? 300 : 0);
                setCaloricAdjustment(plan.caloric_goal - calculatedTdee - planGoalAdjustment);

                setMacros({
                    protein: plan.protein_pct,
                    carb: plan.carb_pct,
                    fat: plan.fat_pct,
                });
            }
        }
        loadPlan();
    }, [patient.id]);

    // Handle macro change
    const handleMacroChange = (macro: 'protein' | 'carb' | 'fat', value: number) => {
        setMacros({ ...macros, [macro]: value });
    };

    // Reset to defaults
    const handleReset = () => {
        setActivityFactor(1.375);
        setGoalType('maintain');
        setCaloricAdjustment(0);
        setMacros(DEFAULT_MACROS);
        setSaveStatus('idle');
    };

    // Save plan
    const handleSave = () => {
        if (!isMacroValid) {
            setErrorMessage('A soma dos macros deve ser 100%');
            setSaveStatus('error');
            return;
        }

        startTransition(async () => {
            const result = await saveNutritionalPlan(patient.id, {
                method: 'harris',
                basal_metabolic_rate: tmb,
                activity_factor: activityFactor,
                goal_type: goalType,
                caloric_goal: caloricGoal,
                protein_pct: macros.protein,
                carb_pct: macros.carb,
                fat_pct: macros.fat,
                protein_g: proteinGrams,
                carb_g: carbGrams,
                fat_g: fatGrams,
            });

            if (result.success) {
                setSaveStatus('success');
                setTimeout(() => setSaveStatus('idle'), 3000);
            } else {
                setErrorMessage(result.error);
                setSaveStatus('error');
            }
        });
    };

    // Dynamic styles for inputs and charts
    const styles = `
        input[type=range] {
            -webkit-appearance: none; 
            background: transparent; 
        }
        input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            height: 16px;
            width: 16px;
            border-radius: 50%;
            background: currentColor;
            cursor: pointer;
            margin-top: -6px; 
            box-shadow: 0 0 0 2px white;
        }
        input[type=range]::-webkit-slider-runnable-track {
            width: 100%;
            height: 4px;
            cursor: pointer;
            background: #E2E8F0;
            border-radius: 2px;
        }
        .donut-chart {
            background: conic-gradient(
                var(--tenant-primary) 0% ${macros.protein}%,
                var(--tenant-secondary) ${macros.protein}% ${macros.protein + macros.carb}%,
                #F59E0B ${macros.protein + macros.carb}% 100%
            );
        }
    `;

    return (
        <div className="font-sans text-slate-900 pb-10">
            <style>{styles}</style>
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">

                {/* Left Column */}
                <div className="lg:col-span-4 flex flex-col gap-4">

                    {/* TMB Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Zap className="w-24 h-24" strokeWidth={1} />
                        </div>
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-sm font-medium text-slate-500">Taxa Metabólica Basal (TMB)</h3>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                                Harris-Benedict
                            </span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-2">
                            <span className="text-3xl font-bold text-slate-900">{tmb.toLocaleString('pt-BR')}</span>
                            <span className="text-primary font-semibold">kcal/dia</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">Calculado com base no peso, altura e idade atuais.</p>
                    </div>

                    {/* Activity Factor */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Activity className="text-primary w-5 h-5" />
                            <h3 className="text-sm font-medium text-slate-700">Fator de Atividade</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {ACTIVITY_FACTORS.map((factor) => (
                                <button
                                    key={factor.value}
                                    onClick={() => setActivityFactor(factor.value)}
                                    className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-colors ${activityFactor === factor.value
                                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                        : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    <span className={`text-sm font-medium ${activityFactor === factor.value ? 'text-primary-hover' : 'text-slate-700'}`}>
                                        {factor.label}
                                    </span>
                                    <span className={`text-xs ${activityFactor === factor.value ? 'text-primary-hover/70' : 'text-slate-400'}`}>
                                        x {factor.value}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* GET / TDEE */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex justify-between items-center">
                        <div>
                            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 mb-1">Gasto Energético Total (GET)</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-slate-900">{tdee.toLocaleString('pt-BR')}</span>
                                <span className="text-sm text-slate-500">kcal</span>
                            </div>
                        </div>
                        <Zap className="text-primary w-8 h-8 opacity-80" />
                    </div>

                    {/* Goal Setting */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex-grow flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Flag className="text-primary w-5 h-5" />
                                <h3 className="text-sm font-medium text-slate-700">Objetivo Nutricional</h3>
                            </div>
                            <div className="bg-slate-100 p-1 rounded-lg grid grid-cols-3 gap-1 mb-6">
                                {GOAL_TYPES.map((goal) => (
                                    <button
                                        key={goal.value}
                                        onClick={() => setGoalType(goal.value)}
                                        className={`py-1.5 px-3 rounded-md text-sm font-medium transition-all ${goalType === goal.value
                                            ? 'bg-white shadow-sm text-primary-hover'
                                            : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        {goal.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-slate-700">Ajuste Calórico</span>
                                <div className="flex items-center bg-slate-100 rounded px-2 py-1">
                                    <input
                                        className="w-12 bg-transparent border-none p-0 text-right text-sm font-bold text-slate-900 focus:ring-0"
                                        type="number"
                                        value={caloricAdjustment}
                                        onChange={(e) => setCaloricAdjustment(Number(e.target.value))}
                                    />
                                    <span className="text-xs text-slate-500 ml-1">kcal</span>
                                </div>
                            </div>
                            <input
                                className="w-full text-primary mb-1"
                                max="1000"
                                min="-1000"
                                type="range"
                                value={caloricAdjustment}
                                onChange={(e) => setCaloricAdjustment(Number(e.target.value))}
                            />
                            <div className="flex justify-between text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                                <span>-1000</span>
                                <span>0</span>
                                <span>+1000</span>
                            </div>
                        </div>
                    </div>

                    {/* Final Goal */}
                    <div className="bg-primary-hover rounded-xl shadow-lg shadow-primary/30 p-6 text-white relative overflow-hidden">
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <h3 className="text-white/90 text-sm font-medium mb-1">Meta Calórica Final</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold">{caloricGoal.toLocaleString('pt-BR')}</span>
                                    <span className="text-lg text-white/80">kcal</span>
                                </div>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                <CheckCircle className="text-white w-6 h-6" />
                            </div>
                        </div>
                        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary rounded-full blur-2xl opacity-50"></div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col h-full relative">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-2">
                                <PieChart className="text-primary w-6 h-6" />
                                <h2 className="text-lg font-semibold text-slate-900">Distribuição de Macronutrientes</h2>
                            </div>
                            <button
                                onClick={handleReset}
                                className="text-xs font-medium text-primary-hover hover:text-primary-dark flex items-center gap-1 transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Redefinir Padrão
                            </button>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-12 items-center flex-grow">
                            {/* Donut Chart */}
                            <div className="relative flex-shrink-0">
                                <div className="donut-chart w-64 h-64 rounded-full flex items-center justify-center shadow-inner">
                                    <div className="w-52 h-52 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                                        <span className="text-xs text-slate-400 uppercase tracking-widest mb-1">Total</span>
                                        <span className={`text-4xl font-bold ${isMacroValid ? 'text-slate-900' : 'text-red-500'}`}>
                                            {Math.round(macroSum)}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Sliders */}
                            <div className="flex-grow w-full space-y-8">
                                {/* Protein */}
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-primary"></div>
                                            <span className="font-semibold text-slate-700">Proteína</span>
                                        </div>
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-xl font-bold text-primary-hover">{macros.protein}%</span>
                                            <span className="text-sm font-medium text-slate-500">{proteinGrams}g</span>
                                        </div>
                                    </div>
                                    <input
                                        className="w-full text-primary h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                                        type="range"
                                        value={macros.protein}
                                        onChange={(e) => handleMacroChange('protein', Number(e.target.value))}
                                        min="0" max="100"
                                    />
                                </div>

                                {/* Carbs */}
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                            <span className="font-semibold text-slate-700">Carboidratos</span>
                                        </div>
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-xl font-bold text-blue-500">{macros.carb}%</span>
                                            <span className="text-sm font-medium text-slate-500">{carbGrams}g</span>
                                        </div>
                                    </div>
                                    <input
                                        className="w-full text-blue-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                                        type="range"
                                        value={macros.carb}
                                        onChange={(e) => handleMacroChange('carb', Number(e.target.value))}
                                        min="0" max="100"
                                    />
                                </div>

                                {/* Fat */}
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                            <span className="font-semibold text-slate-700">Gorduras</span>
                                        </div>
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-xl font-bold text-amber-500">{macros.fat}%</span>
                                            <span className="text-sm font-medium text-slate-500">{fatGrams}g</span>
                                        </div>
                                    </div>
                                    <input
                                        className="w-full text-amber-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                                        type="range"
                                        value={macros.fat}
                                        onChange={(e) => handleMacroChange('fat', Number(e.target.value))}
                                        min="0" max="100"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-slate-100">
                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 text-center">
                                <h4 className="text-xs font-bold text-primary-hover uppercase tracking-wider mb-1">Proteína Total</h4>
                                <div className="text-2xl font-bold text-slate-800">{proteinGrams}g</div>
                                <div className="text-xs text-slate-400">{proteinGrams * 4} kcal</div>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 text-center">
                                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Carbo Total</h4>
                                <div className="text-2xl font-bold text-slate-800">{carbGrams}g</div>
                                <div className="text-xs text-slate-400">{carbGrams * 4} kcal</div>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 text-center">
                                <h4 className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Gordura Total</h4>
                                <div className="text-2xl font-bold text-slate-800">{fatGrams}g</div>
                                <div className="text-xs text-slate-400">{fatGrams * 9} kcal</div>
                            </div>
                        </div>
                    </div>

                    {/* Action Bar */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center justify-between sticky bottom-6 z-20">
                        <div className="flex items-center gap-2 text-slate-500 ml-2">
                            <Info className="w-4 h-4" />
                            <span className="text-sm">
                                {saveStatus === 'success' ? 'Salvo com sucesso!' :
                                    saveStatus === 'error' ? errorMessage :
                                        !isMacroValid ? 'Ajuste os macros para somar 100%' : 'Pronto para salvar'}
                            </span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleReset}
                                className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors text-sm"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isPending || !isMacroValid}
                                className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-medium shadow-md shadow-primary/20 flex items-center gap-2 transition-colors text-sm disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {isPending ? 'Salvando...' : 'Salvar Planejamento'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
