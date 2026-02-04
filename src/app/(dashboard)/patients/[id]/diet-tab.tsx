'use client';

import { useState, useEffect, useTransition, useCallback, useRef } from 'react';
import {
    Plus,
    Search,
    Trash2,
    X,
    Utensils,
    Sun,
    Moon,
    Sunset,
    Lightbulb,
    ChevronRight,
    Coffee,
    Edit2,
    Save,
    Check,
    ArrowRight,
    AlertTriangle
} from 'lucide-react';
import {
    getDietPlan,
    createMeal,
    addFoodToMeal,
    removeFoodFromMeal,
    updateFoodQuantity,
    deleteMeal,
    updateMeal,
    searchFoods
} from '@/app/patients/diet-actions';
import { getNutritionalPlan } from '@/app/patients/planning-actions';
import { DietPlan, DietMeal, DietMealFood, Food, NutritionalPlan } from '@/types/database';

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

export default function DietTab({ patientId }: { patientId: string }) {
    // Data State
    const [plan, setPlan] = useState<DietPlan | null>(null);
    const [nutritionalPlan, setNutritionalPlan] = useState<NutritionalPlan | null>(null);
    const [meals, setMeals] = useState<(DietMeal & { foods: DietMealFood[] })[]>([]);
    const [isPending, startTransition] = useTransition();

    // UI State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Food[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isMealSelectorOpen, setIsMealSelectorOpen] = useState(false);
    const [activeFilter, setActiveFilter] = useState<'all' | 'protein' | 'carbs'>('all');

    // Inline Search State (Meal Card)
    const [inlineSearchMealId, setInlineSearchMealId] = useState<string | null>(null);
    const [inlineQuery, setInlineQuery] = useState('');
    const [inlineResults, setInlineResults] = useState<Food[]>([]);

    // Modals State
    const [foodToAssign, setFoodToAssign] = useState<Food | null>(null);
    const [mealToDelete, setMealToDelete] = useState<DietMeal | null>(null);

    // Editing State
    const [editingMealId, setEditingMealId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editTime, setEditTime] = useState('');

    const PREDEFINED_MEALS = Object.keys(MEAL_HIERARCHY);

    // Initial Load
    // (useEffect moved to after function definitions)

    const sortMeals = useCallback((mealsToSort: (DietMeal & { foods: DietMealFood[] })[]) => {
        return [...mealsToSort].sort((a, b) => {
            const orderA = MEAL_HIERARCHY[a.name] || 99;
            const orderB = MEAL_HIERARCHY[b.name] || 99;

            if (orderA !== orderB) return orderA - orderB;
            return (a.time || '').localeCompare(b.time || '');
        });
    }, []);

    const loadData = useCallback(async () => {
        const [dietRes, nutPlanRes] = await Promise.all([
            getDietPlan(patientId),
            getNutritionalPlan(patientId)
        ]);

        if (dietRes.success) {
            setPlan(dietRes.data.plan);
            setMeals(sortMeals(dietRes.data.meals));
        }

        if (nutPlanRes.success && nutPlanRes.data) {
            setNutritionalPlan(nutPlanRes.data);
        }
    }, [patientId, sortMeals]);

    const handleSearch = async (q: string, filter?: 'all' | 'protein' | 'carbs') => {
        setSearchQuery(q);
        const currentFilter = filter || activeFilter;
        setIsSearching(true);
        const macroFilter = currentFilter === 'all' ? undefined : currentFilter;
        const res = await searchFoods(q, macroFilter);
        if (res.success) setSearchResults(res.data);
        setIsSearching(false);
    };

    useEffect(() => {
        loadData();
        handleSearch('', 'all');
    }, [patientId, loadData]); // Added loadData to deps as good practice, though handleSearch is unstable if not memoized.

    // Handlers
    const handleSelectMeal = async (name: string) => {
        if (!plan) return;
        setIsMealSelectorOpen(false);

        let defaultTime = '00:00';
        const n = name.toLowerCase();
        if (n.includes('café')) defaultTime = '08:00';
        else if (n.includes('lanche da manhã')) defaultTime = '10:00';
        else if (n.includes('almoço')) defaultTime = '12:30';
        else if (n.includes('lanche da tarde')) defaultTime = '15:30';
        else if (n.includes('jantar')) defaultTime = '19:30';
        else if (n.includes('ceia')) defaultTime = '22:00';

        startTransition(async () => {
            const res = await createMeal(plan.id, name, defaultTime);
            if (res.success) loadData();
        });
    }

    const startEditingMeal = (meal: DietMeal) => {
        setEditingMealId(meal.id);
        setEditName(meal.name);
        const timeVal = meal.time ? meal.time.slice(0, 5) : '';
        setEditTime(timeVal);
    };

    const cancelEditingMeal = () => {
        setEditingMealId(null);
        setEditName('');
        setEditTime('');
    };

    const saveEditingMeal = async () => {
        if (!editingMealId) return;
        startTransition(async () => {
            const updateResult = await updateMeal(editingMealId, editName, editTime);
            if (updateResult.success) {
                loadData();
                setEditingMealId(null);
            }
        });
    };

    const handleDeleteClick = (meal: DietMeal) => {
        setMealToDelete(meal);
    }

    const confirmDeleteMeal = async () => {
        if (!mealToDelete) return;
        startTransition(async () => {
            await deleteMeal(mealToDelete.id);
            loadData();
            setMealToDelete(null);
        });
    }

    const handleFilterClick = (filter: 'all' | 'protein' | 'carbs') => {
        setActiveFilter(filter);
        handleSearch(searchQuery, filter);
    };

    // --- Inline Search Logic ---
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

    // --- Add Food Logic ---

    const handleAddFoodToMeal = async (mealId: string, food: Food) => {
        startTransition(async () => {
            await addFoodToMeal(mealId, food.id, 100);
            loadData();
            if (inlineSearchMealId === mealId) {
                setInlineQuery('');
                setInlineResults([]);
            }
            setFoodToAssign(null);
        });
    };

    const handleSidebarItemClick = (food: Food) => {
        setFoodToAssign(food);
    };

    const handleRemoveFood = async (itemId: string) => {
        startTransition(async () => {
            await removeFoodFromMeal(itemId);
            loadData();
        });
    };

    const handleUpdateQuantity = async (itemId: string, newQty: number) => {
        startTransition(async () => {
            await updateFoodQuantity(itemId, newQty);
            loadData();
        });
    };

    const today = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

    return (
        <div className="flex flex-1 overflow-hidden h-full bg-[#F8FAFC]">
            {/* Main Content (Left Column) */}
            <div className="flex-1 flex flex-col overflow-hidden relative border-r border-slate-200">
                <header className="flex-shrink-0 px-8 py-8 flex justify-between items-center bg-[#F8FAFC]">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Cardápio do Dia</h1>
                        <p className="text-slate-500 text-sm mt-1">Hoje, {today}</p>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setIsMealSelectorOpen(!isMealSelectorOpen)}
                            className="bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/20 flex items-center gap-2 transition-all transform hover:scale-105"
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
                </header>

                <div className="flex-1 overflow-y-auto px-8 pb-10 space-y-6">
                    {meals.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
                            <Utensils className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900">Nenhuma refeição criada</h3>
                            <button onClick={() => setIsMealSelectorOpen(true)} className="mt-4 text-primary-hover font-medium hover:underline">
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
                            const isEditing = editingMealId === meal.id;

                            return (
                                <div
                                    key={meal.id}
                                    className={`bg-white rounded-2xl p-6 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border transition-all ${isInlineActive ? 'border-primary ring-1 ring-primary shadow-md' : 'border-slate-100 hover:border-primary/30'}`}
                                >
                                    {/* Meal Header */}
                                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                                        <div className="flex items-center gap-4 flex-1">
                                            <MealIcon name={meal.name} />

                                            {isEditing ? (
                                                <div className="flex gap-2 items-center flex-1">
                                                    <input
                                                        className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-bold w-full max-w-[200px] focus:outline-none focus:ring-2 focus:ring-primary"
                                                        value={editName}
                                                        onChange={(e) => setEditName(e.target.value)}
                                                        placeholder="Nome"
                                                    />
                                                    <input
                                                        className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm w-32 focus:outline-none focus:ring-2 focus:ring-primary"
                                                        type="time"
                                                        value={editTime}
                                                        onChange={(e) => setEditTime(e.target.value)}
                                                    />
                                                    <div className="flex gap-1">
                                                        <button onClick={saveEditingMeal} className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-colors" title="Salvar">
                                                            <Check size={16} />
                                                        </button>
                                                        <button onClick={cancelEditingMeal} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 transition-colors" title="Cancelar">
                                                            <X size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 group">
                                                    <div className="cursor-pointer" onClick={() => startEditingMeal(meal)} title="Clique para editar">
                                                        <div className="flex items-center gap-3">
                                                            <h3 className="font-bold text-lg text-slate-800 hover:text-primary-hover transition-colors">{meal.name}</h3>
                                                            <button
                                                                className="text-slate-300 hover:text-primary transition-all opacity-50 group-hover:opacity-100 scale-90 hover:scale-100"
                                                            >
                                                                <Edit2 size={15} />
                                                            </button>
                                                        </div>
                                                        <span className="text-xs text-slate-500 font-medium hover:text-primary transition-colors">{meal.time ? meal.time.slice(0, 5) : '00:00'}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {!isEditing && (
                                            <div className="text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <div className="font-bold text-slate-800 text-lg">{mealCalories} <span className="text-sm font-normal text-slate-500">kcal</span></div>
                                                    <button
                                                        onClick={() => handleDeleteClick(meal)}
                                                        className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-all"
                                                        title="Excluir Refeição"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                                <div className="text-xs font-medium text-slate-400 mt-1 flex gap-2">
                                                    <span className="text-primary">P: {mealProtein}g</span>
                                                    <span className="text-blue-500">C: {mealCarbs}g</span>
                                                    <span className="text-orange-500">G: {mealFat}g</span>
                                                </div>
                                            </div>
                                        )}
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
                                            <div key={item.id} className="grid grid-cols-12 items-center py-3 px-2 hover:bg-slate-50 rounded-lg transition-colors group relative cursor-default">
                                                <div className="col-span-6 font-medium text-slate-700">{item.name_snapshot}</div>
                                                <div className="col-span-2 text-center text-primary font-bold">
                                                    <input
                                                        type="number"
                                                        defaultValue={item.quantity}
                                                        onBlur={(e) => handleUpdateQuantity(item.id, parseFloat(e.target.value))}
                                                        className="w-16 bg-transparent border-none text-center p-0 focus:ring-0 text-primary font-bold"
                                                    />
                                                </div>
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
                                                            className="flex-1 bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-sm text-slate-800 placeholder-slate-400 shadow-none ring-0 w-full"
                                                            placeholder={`Adicionar em ${meal.name}...`}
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
                                                                        <div className="text-xs text-slate-500">{food.calories} kcal • {food.category}</div>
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
            </div>

            {/* Food Assignment Modal */}
            {foodToAssign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-w-full m-4 border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Adicionar à refeição</h3>
                                <p className="text-sm text-slate-500 mt-1">{foodToAssign.name}</p>
                            </div>
                            <button onClick={() => setFoodToAssign(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                        </div>

                        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                            {meals.length > 0 ? meals.map(meal => (
                                <button
                                    key={meal.id}
                                    onClick={() => handleAddFoodToMeal(meal.id, foodToAssign)}
                                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-primary/5 border border-slate-100 hover:border-primary/30 transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <MealIcon name={meal.name} />
                                        <div className="text-left">
                                            <div className="font-bold text-slate-700 text-sm">{meal.name}</div>
                                            <div className="text-xs text-slate-400">{meal.time ? meal.time.slice(0, 5) : '--:--'}</div>
                                        </div>
                                    </div>
                                    <ArrowRight size={16} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            )) : (
                                <div className="text-center py-4 text-slate-400 text-sm">Nenhuma refeição criada.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {mealToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-w-full m-4 border border-slate-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
                                <AlertTriangle size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Excluir refeição?</h3>
                        </div>

                        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                            Você tem certeza que deseja remover <span className="font-bold text-slate-800">{mealToDelete.name}</span>? Todos os alimentos desta refeição também serão apagados.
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
            )}
        </div>
    );
}
