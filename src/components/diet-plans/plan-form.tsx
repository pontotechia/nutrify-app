'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import {
    ChevronRight,
    ChevronDown,
    Plus,
    Trash2,
    Search,
    X,
    Utensils,
    Sun,
    Moon,
    Sunset,
    Coffee,
    AlertTriangle,
    FolderOpen,
    Calendar,

    User,
    Save
} from 'lucide-react';
import {
    getDietPlans,
    createDietPlan,
    updateDietPlan,
    getPlanMeals,
    createMeal,
    deleteMeal,
    updateMealTime,
    searchFoods,
    addFoodToMeal,
    removeFoodFromMeal,
    getAllFoods
} from '@/app/(dashboard)/diet-plans/actions';
import { DietPlan, DietMeal, DietMealFood, Food } from '@/types/database';

// Meal Icon Component
function MealIcon({ name }: { name: string }) {
    const n = name.toString().toLowerCase();
    if (n.includes('café')) return (
        <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center">
            <Sunset size={20} />
        </div>
    );
    if (n.includes('almoço')) return (
        <div className="w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
            <Sun size={20} />
        </div>
    );
    if (n.includes('jantar')) return (
        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Moon size={20} />
        </div>
    );
    if (n.includes('lanche')) return (
        <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-400 flex items-center justify-center">
            <Coffee size={20} />
        </div>
    );
    return (
        <div className="w-10 h-10 rounded-full bg-primary/20 text-primary-hover flex items-center justify-center">
            <Utensils size={20} />
        </div>
    );
}

const MEAL_HIERARCHY: Record<string, number> = {
    'Café da Manhã': 1,
    'Lanche da Manhã': 2,
    'Almoço': 3,
    'Lanche da Tarde': 4,
    'Jantar': 5,
    'Ceia': 6
};

const PREDEFINED_MEALS = Object.keys(MEAL_HIERARCHY);

// Sort meals by hierarchy order
function sortMeals<T extends { name: string }>(mealsToSort: T[]): T[] {
    return [...mealsToSort].sort((a, b) => {
        const orderA = MEAL_HIERARCHY[a.name] ?? 99;
        const orderB = MEAL_HIERARCHY[b.name] ?? 99;
        return orderA - orderB;
    });
}

interface Props {
    patients: { id: string; full_name: string }[];
}

export default function DietPlanPage({ patients }: Props) {
    // Data State
    const [selectedPatientId, setSelectedPatientId] = useState<string>('');
    const [currentPlan, setCurrentPlan] = useState<DietPlan | null>(null);
    const [meals, setMeals] = useState<(DietMeal & { foods: DietMealFood[] })[]>([]);
    const [isPending, startTransition] = useTransition();

    // Form State
    const [planTitle, setPlanTitle] = useState('Plano Alimentar');
    const [planGoal, setPlanGoal] = useState('');

    // Macro Targets State
    const [targetCalories, setTargetCalories] = useState(2000);
    const [proteinPct, setProteinPct] = useState(30);
    const [carbsPct, setCarbsPct] = useState(50);
    const [fatPct, setFatPct] = useState(20);
    const [specialRules, setSpecialRules] = useState<string[]>([]);

    // UI State
    const [isMealSelectorOpen, setIsMealSelectorOpen] = useState(false);
    const [mealToDelete, setMealToDelete] = useState<DietMeal | null>(null);

    // Inline Search State
    const [inlineSearchMealId, setInlineSearchMealId] = useState<string | null>(null);
    const [inlineQuery, setInlineQuery] = useState('');
    const [inlineResults, setInlineResults] = useState<Food[]>([]);

    // Warning Modal State
    const [warningMessage, setWarningMessage] = useState<string | null>(null);

    // Food List Modal State
    const [isFoodListModalOpen, setIsFoodListModalOpen] = useState(false);
    const [allFoods, setAllFoods] = useState<Food[]>([]);

    // Saved Plans Modal State
    const [isPlansModalOpen, setIsPlansModalOpen] = useState(false);
    const [savedPlans, setSavedPlans] = useState<(DietPlan & { patients: { full_name: string } | null })[]>([]);

    const handleOpenFoodList = async () => {
        setIsFoodListModalOpen(true);
        const res = await getAllFoods();
        if (res.success) {
            setAllFoods(res.data);
        }
    };

    const loadCurrentPlan = useCallback(async (specificPlanId?: string) => {
        if (!selectedPatientId && !specificPlanId) return;

        let targetPlan: DietPlan | null = null;

        if (specificPlanId) {
            // Fetch all plans to find the specific one
            const plansRes = await getDietPlans();
            if (plansRes.success) {
                targetPlan = plansRes.data.find(p => p.id === specificPlanId) || null;
            }

            // If loading a specific plan from a different patient, update selectedPatientId
            // This is safe because specificPlanId is provided only by direct user interaction
            if (targetPlan && targetPlan.patient_id !== selectedPatientId) {
                // We update the patient ID, but we also continue to set the plan state
                // The useEffect will trigger again, but that's acceptable for a context switch
                setSelectedPatientId(targetPlan.patient_id);
            }
        } else {
            // Find active plan for selected patient
            const plansRes = await getDietPlans();
            if (plansRes.success) {
                targetPlan = plansRes.data.find(
                    (p: DietPlan) => p.patient_id === selectedPatientId && p.is_active
                ) || null;
            }
        }

        if (targetPlan) {
            setCurrentPlan(targetPlan);
            setPlanTitle(targetPlan.name || 'Plano Alimentar');
            setPlanGoal(targetPlan.goal || '');

            // Load macro targets
            if (targetPlan.config_macros && typeof targetPlan.config_macros === 'object') {
                const macros = targetPlan.config_macros as {
                    calories?: number;
                    protein_pct?: number;
                    carb_pct?: number;
                    fat_pct?: number;
                    protein?: number;
                    carbs?: number;
                    fat?: number;
                };
                if (macros.calories) setTargetCalories(macros.calories);

                setProteinPct(macros.protein_pct || macros.protein || 30);
                setCarbsPct(macros.carb_pct || macros.carbs || 50);
                setFatPct(macros.fat_pct || macros.fat || 20);
            }

            // Load special rules
            if (targetPlan.special_rules) setSpecialRules(targetPlan.special_rules);

            // Load meals
            const mealsRes = await getPlanMeals(targetPlan.id);
            if (mealsRes.success) {
                setMeals(sortMeals(mealsRes.data));
            }
        } else if (!specificPlanId && selectedPatientId) {
            // Only create new plan if looking for active plan of a selected patient and none found
            const newPlanRes = await createDietPlan({
                patient_id: selectedPatientId,
                title: 'Plano Alimentar',
                goal: '',
                start_date: new Date().toISOString().split('T')[0],
                end_date: null,
                config_macros: { calories: 2000, protein_pct: 30, carb_pct: 50, fat_pct: 20 },
                special_rules: [],
                recommendations: ''
            });

            if (newPlanRes.success) {
                setCurrentPlan(newPlanRes.data);
                setMeals([]);
            }
        }
    }, [selectedPatientId]);

    const handleOpenPlansModal = async () => {
        setIsPlansModalOpen(true);
        const res = await getDietPlans();
        if (res.success) {
            setSavedPlans(res.data);
        }
    };

    // Load patient's plan when selected
    // Load patient's plan when selected (only if we are not already viewing a plan for this patient - simplifying to just reload for now)
    // To allow switching patients to reload their active plan
    useEffect(() => {
        if (selectedPatientId) {
            // Check if current plan matches the selected patient. If so, maybe don't reload?
            // But user might want to switch back to the "Active" plan of this patient if they were viewing an old one.
            // For now, let's allow reloading.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            void loadCurrentPlan();
        }
    }, [selectedPatientId, loadCurrentPlan]);

    // Auto-select first patient if available
    useEffect(() => {
        if (patients.length > 0 && !selectedPatientId) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSelectedPatientId(patients[0].id);
        }
    }, [patients, selectedPatientId]);

    // Meal Handlers
    const handleSelectMeal = async (name: string) => {
        if (!currentPlan) return;
        setIsMealSelectorOpen(false);

        // Check for duplicate meal
        const mealExists = meals.some(m => m.name === name);
        if (mealExists) {
            setWarningMessage(`A refeição "${name}" já foi adicionada. Remova a existente para adicionar novamente.`);
            return;
        }

        let defaultTime = '00:00';
        const n = name.toLowerCase();
        if (n.includes('café')) defaultTime = '08:00';
        else if (n.includes('lanche da manhã')) defaultTime = '10:00';
        else if (n.includes('almoço')) defaultTime = '12:30';
        else if (n.includes('lanche da tarde')) defaultTime = '15:30';
        else if (n.includes('jantar')) defaultTime = '19:30';
        else if (n.includes('ceia')) defaultTime = '22:00';

        startTransition(async () => {
            const res = await createMeal(currentPlan.id, name, defaultTime);
            if (res.success) {
                loadCurrentPlan();
            }
        });
    };

    const handleDeleteClick = (meal: DietMeal) => {
        setMealToDelete(meal);
    };

    const confirmDeleteMeal = async () => {
        if (!mealToDelete) return;
        startTransition(async () => {
            await deleteMeal(mealToDelete.id);
            loadCurrentPlan();
            setMealToDelete(null);
        });
    };

    const handleTimeChange = (mealId: string, newTime: string) => {
        startTransition(async () => {
            await updateMealTime(mealId, newTime);
            // Optimistic update could be done here, but loadPatientPlan will refresh it
            loadCurrentPlan();
        });
    };

    // Inline Search Logic
    const handleInlineSearch = async (q: string) => {
        setInlineQuery(q);
        if (q.length < 2) {
            setInlineResults([]);
            return;
        }
        const res = await searchFoods(q);
        if (res.success) setInlineResults(res.data);
    };

    const activateInlineSearch = (mealId: string) => {
        setInlineSearchMealId(mealId);
        setInlineQuery('');
        setInlineResults([]);
    };

    const cancelInlineSearch = () => {
        setInlineSearchMealId(null);
        setInlineQuery('');
        setInlineResults([]);
    };

    // Add Food Logic
    const handleAddFoodToMeal = async (mealId: string, food: Food) => {
        startTransition(async () => {
            await addFoodToMeal(mealId, food.id, food.base_qty);
            loadCurrentPlan();
            if (inlineSearchMealId === mealId) {
                setInlineQuery('');
                setInlineResults([]);
            }
        });
    };

    const handleRemoveFood = async (itemId: string) => {
        startTransition(async () => {
            await removeFoodFromMeal(itemId);
            loadCurrentPlan();
        });
    };

    // Save Settings Handler
    const handleSaveSettings = async () => {
        if (!currentPlan) return;

        startTransition(async () => {
            const res = await updateDietPlan(currentPlan.id, {
                name: planTitle,
                goal: planGoal,
                config_macros: {
                    calories: targetCalories,
                    protein: proteinPct,
                    carbs: carbsPct,
                    fat: fatPct
                },
                special_rules: specialRules
            });

            if (res.success) {
                setCurrentPlan(res.data);
            }
        });
    };

    // Toggle dietary restriction
    const toggleRestriction = (rule: string) => {
        setSpecialRules(prev =>
            prev.includes(rule)
                ? prev.filter(r => r !== rule)
                : [...prev, rule]
        );
    };

    // Calculate macro distribution percentage
    const macroTotal = proteinPct + carbsPct + fatPct;


    // Calculate Totals
    const totalCalories = meals.reduce((acc, meal) =>
        acc + (meal.foods?.reduce((a, f) => a + f.calories, 0) || 0), 0
    );
    const totalProtein = meals.reduce((acc, meal) =>
        acc + (meal.foods?.reduce((a, f) => a + f.protein, 0) || 0), 0
    );
    const totalCarbs = meals.reduce((acc, meal) =>
        acc + (meal.foods?.reduce((a, f) => a + f.carbs, 0) || 0), 0
    );
    const totalFat = meals.reduce((acc, meal) =>
        acc + (meal.foods?.reduce((a, f) => a + f.fat, 0) || 0), 0
    );

    const today = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    const selectedPatient = patients.find(p => p.id === selectedPatientId);

    return (
        <div className="flex h-full w-full bg-[#F8FAFC]">
            {/* Left Panel: Plan Settings */}
            <div className="w-[380px] bg-white border-r border-slate-200 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800">Configurações do Plano</h2>
                    <p className="text-sm text-slate-500 mt-1">Defina as metas e restrições do paciente.</p>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Patient Select */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Paciente</label>
                        <div className="relative">
                            <select
                                value={selectedPatientId}
                                onChange={(e) => setSelectedPatientId(e.target.value)}
                                className="w-full h-12 px-4 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                                <option value="">Selecione um paciente</option>
                                {patients.map((patient) => (
                                    <option key={patient.id} value={patient.id}>
                                        {patient.full_name}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                size={20}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />
                        </div>
                    </div>

                    {/* Saved Plans Button - Moved here for better UX hierarchy */}
                    <div className="pt-0 pb-2">
                        <button
                            onClick={handleOpenPlansModal}
                            className="w-full h-10 flex items-center justify-center gap-2 rounded-lg border-2 border-yellow-400 text-slate-700 font-bold bg-yellow-50 hover:bg-yellow-100 transition-colors shadow-sm"
                        >
                            <FolderOpen size={18} className="text-yellow-600" />
                            Meus Planos
                        </button>
                    </div>

                    {/* Plan Title */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Título do Plano</label>
                        <input
                            type="text"
                            value={planTitle}
                            onChange={(e) => setPlanTitle(e.target.value)}
                            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>

                    {/* Objective */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Objetivo</label>
                        <input
                            type="text"
                            value={planGoal}
                            onChange={(e) => setPlanGoal(e.target.value)}
                            placeholder="Ex: Hipertrofia, Emagrecimento..."
                            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-slate-100" />

                    {/* Macro Summary */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-800">Totais do Dia</h3>
                            <span className="text-xs font-medium text-primary-hover bg-primary/10 px-2 py-1 rounded-md">
                                {meals.length} refeições
                            </span>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Calorias</span>
                                <span className="text-lg font-bold text-slate-800">{Math.round(totalCalories)} kcal</span>
                            </div>
                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary rounded-full transition-all"
                                    style={{ width: `${Math.min((totalCalories / targetCalories) * 100, 100)}%` }}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3 pt-2">
                                <div className="text-center">
                                    <div className="text-xs text-slate-500">Proteína</div>
                                    <div className="text-sm font-bold text-blue-600">{Math.round(totalProtein)}g</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs text-slate-500">Carboidrato</div>
                                    <div className="text-sm font-bold text-orange-500">{Math.round(totalCarbs)}g</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs text-slate-500">Gordura</div>
                                    <div className="text-sm font-bold text-yellow-500">{Math.round(totalFat)}g</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-slate-100" />

                    {/* Macro Targets */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-800">Macro Targets</h3>
                            <span className={`text-xs font-medium px-2 py-1 rounded-md ${macroTotal === 100
                                ? 'text-primary-hover bg-primary/10'
                                : 'text-amber-600 bg-amber-50'
                                }`}>
                                {macroTotal === 100 ? 'Balanced' : `${macroTotal}%`}
                            </span>
                        </div>

                        {/* Total Calories */}
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-slate-500 uppercase">Total Calories</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={targetCalories}
                                    onChange={(e) => setTargetCalories(Number(e.target.value))}
                                    className="w-full h-14 px-4 pr-14 rounded-xl border border-slate-200 bg-white text-lg font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">kcal</span>
                            </div>
                        </div>

                        {/* Macro Distribution */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <label className="text-xs text-slate-500">Protein</label>
                                <input
                                    type="number"
                                    value={proteinPct}
                                    onChange={(e) => setProteinPct(Number(e.target.value))}
                                    className="w-full h-10 px-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-slate-500">Carbs</label>
                                <input
                                    type="number"
                                    value={carbsPct}
                                    onChange={(e) => setCarbsPct(Number(e.target.value))}
                                    className="w-full h-10 px-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-slate-500">Fat</label>
                                <input
                                    type="number"
                                    value={fatPct}
                                    onChange={(e) => setFatPct(Number(e.target.value))}
                                    className="w-full h-10 px-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 text-center focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        {/* Distribution Bar */}
                        <div className="space-y-1">
                            <div className="flex justify-between">
                                <span className="text-xs text-slate-500">Distribution</span>
                                <span className={`text-xs font-bold ${macroTotal === 100 ? 'text-primary' : 'text-amber-600'}`}>{macroTotal}%</span>
                            </div>
                            <div className="flex h-2 rounded-full overflow-hidden bg-slate-200">
                                <div style={{ width: `${proteinPct}%` }} className="h-full bg-blue-500" />
                                <div style={{ width: `${carbsPct}%` }} className="h-full bg-orange-400" />
                                <div style={{ width: `${fatPct}%` }} className="h-full bg-yellow-400" />
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-slate-100" />


                    {/* Dietary Restrictions */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-slate-700">Restrições & Preferências</label>
                        <div className="flex flex-wrap gap-2">
                            {['Low Carb', 'Vegano', 'Sem Lactose', 'Sem Glúten'].map((rule) => (
                                <label
                                    key={rule}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${specialRules.includes(rule)
                                        ? 'border-primary bg-primary/5'
                                        : 'border-slate-200 bg-slate-50'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={specialRules.includes(rule)}
                                        onChange={() => toggleRestriction(rule)}
                                        className="w-4 h-4 accent-primary"
                                    />
                                    <span className="text-sm text-slate-700">{rule}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Save Button */}
                    <button
                        onClick={handleSaveSettings}
                        disabled={isPending || !currentPlan}
                        className="w-full h-14 mt-4 flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-primary-foreground font-bold transition-all shadow-lg shadow-primary/25"
                    >
                        <Save size={20} />
                        {isPending ? 'Salvando...' : 'Salvar Configurações'}
                    </button>


                </div>
            </div>

            {/* Main Content: Meal Planner */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="flex-shrink-0 px-8 py-6 flex justify-between items-center bg-white border-b border-slate-100">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-800">Cardápio</h1>
                            {selectedPatient && (
                                <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary-hover rounded-full text-sm font-medium">
                                    <User size={14} />
                                    {selectedPatient.full_name}
                                </span>
                            )}
                        </div>
                        <p className="text-slate-500 text-sm mt-1">Hoje, {today}</p>
                    </div>

                    <div className="relative flex items-center gap-3">
                        <button
                            onClick={handleOpenFoodList}
                            className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 hover:text-primary-hover transition-colors flex items-center gap-2"
                        >
                            <Search size={18} />
                            Alimentos Disponíveis
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => setIsMealSelectorOpen(!isMealSelectorOpen)}
                                disabled={!currentPlan || isPending}
                                className="bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-primary-foreground px-5 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/20 flex items-center gap-2 transition-all transform hover:scale-105 disabled:transform-none"
                            >
                                <Plus size={20} />
                                Nova Refeição
                            </button>

                            {isMealSelectorOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setIsMealSelectorOpen(false)}
                                    />
                                    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                            Escolha o tipo
                                        </div>
                                        {PREDEFINED_MEALS.map((meal) => (
                                            <button
                                                key={meal}
                                                onClick={() => handleSelectMeal(meal)}
                                                className="w-full text-left px-4 py-3 text-sm text-slate-600 hover:bg-primary/5 hover:text-primary-hover font-medium transition-colors border-b border-slate-50 last:border-0 flex items-center justify-between group"
                                            >
                                                {meal}
                                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
                    {!selectedPatientId ? (
                        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
                            <User className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900">Selecione um paciente</h3>
                            <p className="text-slate-500 mt-2">Escolha um paciente no painel esquerdo para começar.</p>
                        </div>
                    ) : meals.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
                            <Utensils className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900">Nenhuma refeição criada</h3>
                            <button
                                onClick={() => setIsMealSelectorOpen(true)}
                                className="mt-4 text-primary-hover font-medium hover:underline"
                            >
                                Criar primeira refeição
                            </button>
                        </div>
                    ) : (
                        meals.map((meal) => {
                            const mealCalories = Math.round(meal.foods?.reduce((a, b) => a + b.calories, 0) || 0);
                            const mealProtein = Math.round(meal.foods?.reduce((a, b) => a + b.protein, 0) || 0);
                            const mealCarbs = Math.round(meal.foods?.reduce((a, b) => a + b.carbs, 0) || 0);
                            const mealFat = Math.round(meal.foods?.reduce((a, b) => a + b.fat, 0) || 0);
                            const isInlineActive = inlineSearchMealId === meal.id;

                            return (
                                <div
                                    key={meal.id}
                                    className={`bg-white rounded-2xl p-6 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border transition-all ${isInlineActive ? 'border-primary ring-1 ring-primary shadow-md' : 'border-slate-100 hover:border-primary/20'}`}
                                >
                                    {/* Meal Header */}
                                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                                        <div className="flex items-center gap-4">
                                            <MealIcon name={meal.name} />
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-800">{meal.name}</h3>
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    <input
                                                        type="time"
                                                        defaultValue={meal.time ? meal.time.slice(0, 5) : '00:00'}
                                                        onBlur={(e) => handleTimeChange(meal.id, e.target.value)}
                                                        className="text-xs text-slate-500 font-medium bg-transparent border border-slate-200 rounded px-2 py-0.5 hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors w-[85px]"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <div className="font-bold text-slate-800 text-lg">
                                                    {mealCalories} <span className="text-sm font-normal text-slate-500">kcal</span>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteClick(meal)}
                                                    className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-all"
                                                    title="Excluir Refeição"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                            <div className="text-xs font-medium text-slate-400 mt-1 flex gap-2 justify-end">
                                                <span className="text-blue-500">P: {mealProtein}g</span>
                                                <span className="text-orange-500">C: {mealCarbs}g</span>
                                                <span className="text-yellow-500">G: {mealFat}g</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Meal Table */}
                                    <div className="space-y-1">
                                        {meal.foods && meal.foods.length > 0 && (
                                            <div className="grid grid-cols-12 text-xs font-medium text-slate-400 uppercase tracking-wider mb-2 px-2">
                                                <div className="col-span-6">Alimento</div>
                                                <div className="col-span-2 text-center">Qtd.</div>
                                                <div className="col-span-2 text-center">Unid.</div>
                                                <div className="col-span-2 text-right">Kcal</div>
                                            </div>
                                        )}

                                        {meal.foods?.map((item) => (
                                            <div
                                                key={item.id}
                                                className="grid grid-cols-12 items-center py-3 px-2 hover:bg-slate-50 rounded-lg transition-colors group relative"
                                            >
                                                <div className="col-span-6 font-medium text-slate-700">{item.name_snapshot}</div>
                                                <div className="col-span-2 text-center text-primary-hover font-bold">{item.quantity}</div>
                                                <div className="col-span-2 text-center text-slate-500 text-sm">{item.measure_unit || 'g'}</div>
                                                <div className="col-span-2 text-right text-slate-700 font-medium">{Math.round(item.calories)}</div>

                                                <button
                                                    onClick={() => handleRemoveFood(item.id)}
                                                    className="absolute -right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white shadow-sm rounded-full text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all border border-slate-100"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}

                                        {/* Inline Search / Add Button */}
                                        <div className="mt-6 relative">
                                            {isInlineActive ? (
                                                <div className="relative animate-in fade-in zoom-in-95 duration-200">
                                                    <div className="flex items-center gap-2 border-2 border-primary rounded-lg bg-white px-3 py-2 shadow-sm">
                                                        <Search size={18} className="text-primary" />
                                                        <input
                                                            autoFocus
                                                            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-800 placeholder-slate-400"
                                                            placeholder={`Buscar alimento para ${meal.name}...`}
                                                            value={inlineQuery}
                                                            onChange={(e) => handleInlineSearch(e.target.value)}
                                                        />
                                                        <button
                                                            onClick={cancelInlineSearch}
                                                            className="text-slate-400 hover:text-slate-600"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </div>

                                                    {/* Inline Results Dropdown */}
                                                    {inlineResults.length > 0 && (
                                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 z-50 max-h-60 overflow-y-auto">
                                                            {inlineResults.map((food) => (
                                                                <button
                                                                    key={food.id}
                                                                    onClick={() => handleAddFoodToMeal(meal.id, food)}
                                                                    className="w-full text-left px-4 py-3 hover:bg-primary/5 transition-colors flex items-center justify-between group border-b border-slate-50 last:border-0"
                                                                >
                                                                    <div>
                                                                        <div className="font-medium text-slate-800 text-sm">{food.name}</div>
                                                                        <div className="text-xs text-slate-500">
                                                                            {food.calories} kcal • {food.base_qty}{food.base_unit}
                                                                        </div>
                                                                    </div>
                                                                    <Plus size={16} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => activateInlineSearch(meal.id)}
                                                    className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-primary text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 group"
                                                >
                                                    <Plus size={18} className="group-hover:scale-110 transition-transform" />
                                                    Adicionar Alimento
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div >

            {/* All Foods List Modal */}
            {
                isFoodListModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white rounded-2xl shadow-2xl w-[600px] max-w-full m-4 border border-slate-100 flex flex-col max-h-[80vh]">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-slate-800">Alimentos Disponíveis</h3>
                                <button
                                    onClick={() => setIsFoodListModalOpen(false)}
                                    className="text-slate-400 hover:text-slate-600"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto">
                                {allFoods.length === 0 ? (
                                    <p className="text-center text-slate-500">Carregando alimentos...</p>
                                ) : (
                                    <div className="space-y-2">
                                        {allFoods.map(food => (
                                            <div key={food.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-colors">
                                                <div>
                                                    <div className="font-medium text-slate-800">{food.name}</div>
                                                    <div className="text-xs text-slate-500">
                                                        {food.calories} kcal • {food.base_qty}{food.base_unit}
                                                    </div>
                                                </div>
                                                <div className="text-xs font-medium text-slate-400 flex gap-2">
                                                    <span className="text-blue-500">P: {food.protein}g</span>
                                                    <span className="text-orange-500">C: {food.carbs}g</span>
                                                    <span className="text-yellow-500">G: {food.fat}g</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
                                <p className="text-xs text-center text-slate-500">
                                    Mostrando os primeiros 50 alimentos. Use a busca nas refeições para encontrar outros.
                                </p>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Delete Confirmation Modal */}
            {
                mealToDelete && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-w-full m-4 border border-slate-100">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
                                    <AlertTriangle size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">Excluir refeição?</h3>
                            </div>

                            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                                Você tem certeza que deseja remover <span className="font-bold text-slate-800">{mealToDelete.name}</span>?
                                Todos os alimentos desta refeição também serão apagados.
                            </p>

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setMealToDelete(null)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmDeleteMeal}
                                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors shadow-lg shadow-red-500/20"
                                >
                                    Sim, Excluir
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
            {/* Saved Plans Modal */}
            {isPlansModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-[600px] max-w-full m-4 border border-slate-100 flex flex-col max-h-[85vh] overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">Planos Salvos</h3>
                                <p className="text-sm text-slate-500">Gerencie seus planos alimentares</p>
                            </div>
                            <button onClick={() => setIsPlansModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-2">
                            {savedPlans.length === 0 ? (
                                <div className="p-10 text-center text-slate-500">
                                    <FolderOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                                    <p>Nenhum plano salvo encontrado.</p>
                                </div>
                            ) : (
                                <div className="space-y-2 p-2">
                                    {savedPlans.map(plan => (
                                        <div key={plan.id} className="bg-white border border-slate-100 rounded-xl p-4 hover:border-primary/30 hover:shadow-md transition-all group">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-bold text-slate-800">{plan.name || 'Sem nome'}</h4>
                                                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                                        <span className="flex items-center gap-1">
                                                            <User size={14} />
                                                            {plan.patients?.full_name || 'Paciente desconhecido'}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar size={14} />
                                                            {new Date(plan.created_at).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    {plan.goal && (
                                                        <span className="inline-block mt-2 px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                                                            {plan.goal}
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        loadCurrentPlan(plan.id);
                                                        setIsPlansModalOpen(false);
                                                    }}
                                                    className="px-4 py-2 bg-primary/10 text-primary-hover rounded-lg font-medium hover:bg-primary/20 transition-colors text-sm"
                                                >
                                                    Abrir
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Warning Modal */}
            {warningMessage && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-w-full m-4 border border-slate-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center">
                                <AlertTriangle size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Atenção</h3>
                        </div>

                        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                            {warningMessage}
                        </p>

                        <div className="flex justify-end">
                            <button
                                onClick={() => setWarningMessage(null)}
                                className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium transition-colors shadow-lg shadow-slate-800/20"
                            >
                                Entendi
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
