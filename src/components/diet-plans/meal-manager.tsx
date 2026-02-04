'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { DietMeal, DietMealFood } from '@/types/database';
import { getPlanMeals, createMeal } from '@/app/(dashboard)/diet-plans/actions';
import MealCard from './meal-card';

interface MealManagerProps {
    planId: string;
}

export default function MealManager({ planId }: MealManagerProps) {
    const [meals, setMeals] = useState<(DietMeal & { foods: DietMealFood[] })[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, startCreation] = useTransition();

    const fetchMeals = useCallback(async () => {
        setIsLoading(true);
        const res = await getPlanMeals(planId);
        if (res.success) {
            setMeals(res.data);
        }
        setIsLoading(false);
    }, [planId]);

    useEffect(() => {
        if (planId) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            void fetchMeals();
        }
    }, [planId, fetchMeals]);

    const handleAddMeal = async () => {
        const name = prompt('Nome da refeição (ex: Café da Manhã):');
        if (!name) return;

        const time = prompt('Horário (ex: 08:00):');

        startCreation(async () => {
            const res = await createMeal(planId, name, time || '');
            if (res.success) {
                fetchMeals();
            } else {
                alert(res.error);
            }
        });
    };

    // Calculate total macros from all meals
    const totalMacros = meals.reduce((acc, meal) => {
        const mealMacros = (meal.foods || []).reduce((mAcc, food) => ({
            calories: mAcc.calories + food.calories,
            protein: mAcc.protein + food.protein,
            carbs: mAcc.carbs + food.carbs,
            fat: mAcc.fat + food.fat
        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

        return {
            calories: acc.calories + mealMacros.calories,
            protein: acc.protein + mealMacros.protein,
            carbs: acc.carbs + mealMacros.carbs,
            fat: acc.fat + mealMacros.fat
        };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    if (isLoading && meals.length === 0) return <div className="p-8 text-center text-gray-400"><Loader2 className="animate-spin mx-auto mb-2 text-emerald-500" />Carregando cardápio...</div>;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16">

            {/* Context Header */}
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        Cardápio do Dia
                        <span className="bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">Dia 1</span>
                    </h1>
                </div>

                {/* Macro Summary Pills */}
                <div className="flex items-center gap-3 bg-white p-2 pr-6 rounded-full border border-gray-200 shadow-sm">
                    <div className="px-4 py-2 bg-gray-50 rounded-full">
                        <span className="text-xs uppercase font-bold text-gray-400 block">Calorias</span>
                        <span className="text-sm font-bold text-gray-900">{Math.round(totalMacros.calories)} <span className="text-gray-400 font-normal">kcal</span></span>
                    </div>
                    <div className="flex gap-4 px-2">
                        <div className="text-center">
                            <span className="text-[10px] font-bold text-gray-400 uppercase block">Prot</span>
                            <span className="text-sm font-bold text-blue-600">{Math.round(totalMacros.protein)}g</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-bold text-gray-400 uppercase block">Carb</span>
                            <span className="text-sm font-bold text-orange-500">{Math.round(totalMacros.carbs)}g</span>
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-bold text-gray-400 uppercase block">Gord</span>
                            <span className="text-sm font-bold text-yellow-500">{Math.round(totalMacros.fat)}g</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Action */}
            <button
                onClick={handleAddMeal}
                disabled={isCreating}
                className="group w-full py-6 border-2 border-dashed border-emerald-100 hover:border-emerald-300 bg-emerald-50/30 hover:bg-emerald-50 rounded-2xl flex items-center justify-center gap-3 transition-all mb-8 active:scale-[0.99]"
            >
                <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform text-emerald-600">
                    {isCreating ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                </div>
                <span className="text-lg font-semibold text-emerald-700 group-hover:text-emerald-800">Nova Refeição</span>
            </button>

            {/* Meal List */}
            <div className="space-y-6">
                {meals.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                            <Plus size={32} />
                        </div>
                        <p className="text-gray-400 font-medium">Cadastre a primeira refeição acima.</p>
                    </div>
                ) : (
                    meals.map(meal => (
                        <MealCard key={meal.id} meal={meal} onUpdate={fetchMeals} />
                    ))
                )}
            </div>
        </div>
    );
}
