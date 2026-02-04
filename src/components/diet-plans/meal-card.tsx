'use client';

import { DietMeal, DietMealFood } from '@/types/database';
import { deleteMeal, removeFoodFromMeal } from '@/app/(dashboard)/diet-plans/actions';
import { Trash2, Plus, Sunrise, Sun, Sunset, Moon, Clock } from 'lucide-react';
import { useState, useTransition } from 'react';
import AddFoodModal from './add-food-modal';

interface MealCardProps {
    meal: DietMeal & { foods: DietMealFood[] };
    onUpdate: () => void;
}

export default function MealCard({ meal, onUpdate }: MealCardProps) {
    const [isDeleting, startDeletion] = useTransition();
    const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);

    // Calculate totals
    const totals = (meal.foods || []).reduce((acc, item) => ({
        calories: acc.calories + item.calories,
        protein: acc.protein + item.protein,
        carbs: acc.carbs + item.carbs,
        fat: acc.fat + item.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    const handleDeleteMeal = () => {
        if (confirm('Excluir esta refeição inteira?')) {
            startDeletion(async () => {
                await deleteMeal(meal.id);
                onUpdate();
            });
        }
    };

    const handleRemoveFood = async (itemId: string) => {
        if (confirm('Remover este alimento?')) {
            await removeFoodFromMeal(itemId);
            onUpdate();
        }
    }

    const getIcon = () => {
        const name = meal.name.toLowerCase();
        if (name.includes('manhã') || name.includes('café')) return <Sunrise size={20} className="text-orange-500" />;
        if (name.includes('almoço')) return <Sun size={20} className="text-yellow-500" />;
        if (name.includes('tarde') || name.includes('lanche')) return <Sunset size={20} className="text-orange-400" />;
        if (name.includes('jantar') || name.includes('ceia')) return <Moon size={20} className="text-indigo-500" />;
        return <Clock size={20} className="text-primary" />;
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-white rounded-full shadow-sm border border-gray-100">
                        {getIcon()}
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                            {meal.name}
                            {/* Edit icon could go here */}
                        </h4>
                        <span className="text-sm text-gray-400 font-medium">{meal.time || '--:--'}</span>
                    </div>
                </div>

                <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">{Math.round(totals.calories)} <span className="text-xs font-normal text-gray-400">kcal</span></div>
                    <div className="text-xs font-medium text-gray-500 flex gap-2 mt-1">
                        <span className="text-primary-hover">P: {Math.round(totals.protein)}g</span>
                        <span className="text-blue-600">C: {Math.round(totals.carbs)}g</span>
                        <span className="text-amber-600">G: {Math.round(totals.fat)}g</span>
                    </div>
                </div>

                <button
                    onClick={handleDeleteMeal}
                    disabled={isDeleting}
                    className="ml-4 text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                    <Trash2 size={18} />
                </button>
            </div>

            {/* Food List */}
            <div className="p-4">
                <div className="grid grid-cols-12 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2">
                    <div className="col-span-6">Alimento</div>
                    <div className="col-span-2 text-center">Qtd.</div>
                    <div className="col-span-2 text-center">Unid.</div>
                    <div className="col-span-2 text-right">Kcal</div>
                </div>

                <div className="space-y-1">
                    {meal.foods && meal.foods.map(food => (
                        <div key={food.id} className="grid grid-cols-12 items-center py-3 px-2 hover:bg-gray-50 rounded-lg transition-colors group text-sm border-b border-gray-50 last:border-0">
                            <div className="col-span-6 font-medium text-gray-700 truncate pr-2" title={food.name_snapshot}>
                                {food.name_snapshot}
                            </div>
                            <div className="col-span-2 text-center font-bold text-primary-hover">
                                {food.quantity}
                            </div>
                            <div className="col-span-2 text-center text-gray-500 text-xs">
                                {food.measure_unit}
                            </div>
                            <div className="col-span-2 text-right font-medium text-gray-900 flex justify-end gap-2 items-center">
                                {Math.round(food.calories)}
                                <button
                                    onClick={() => handleRemoveFood(food.id)}
                                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {(!meal.foods || meal.foods.length === 0) && (
                        <p className="text-center text-gray-400 text-sm py-4 italic">Nenhum alimento adicionado.</p>
                    )}
                </div>

                {/* Add Button */}
                <button
                    onClick={() => setIsAddFoodOpen(true)}
                    className="mt-4 w-full py-3 border border-dashed border-primary/30 text-primary hover:bg-primary/5 rounded-xl flex justify-center items-center gap-2 text-sm font-bold transition-all hover:shadow-sm"
                >
                    <Plus size={16} /> Adicionar Alimento
                </button>
            </div>

            {/* Modal */}
            <AddFoodModal
                isOpen={isAddFoodOpen}
                onClose={() => setIsAddFoodOpen(false)}
                mealId={meal.id}
                onSuccess={onUpdate}
            />
        </div>
    );
}
