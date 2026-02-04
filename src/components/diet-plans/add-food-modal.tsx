'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, Loader2, Plus, X } from 'lucide-react';
import { searchFoods, addFoodToMeal } from '@/app/(dashboard)/diet-plans/actions';
import { Food } from '@/types/database';

interface AddFoodModalProps {
    isOpen: boolean;
    onClose: () => void;
    mealId: string;
    onSuccess: () => void;
}

export default function AddFoodModal({ isOpen, onClose, mealId, onSuccess }: AddFoodModalProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Food[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedFood, setSelectedFood] = useState<Food | null>(null);
    const [quantity, setQuantity] = useState<number>(100);
    const [isSaving, setIsSaving] = useState(false);

    const handleSearch = useCallback(async () => {
        setLoading(true);
        const res = await searchFoods(query);
        if (res.success) {
            setResults(res.data);
        }
        setLoading(false);
    }, [query]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.length >= 2) {
                void handleSearch();
            } else {
                setResults([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [query, handleSearch]);

    const handleAdd = async () => {
        if (!selectedFood) return;
        setIsSaving(true);
        const res = await addFoodToMeal(mealId, selectedFood.id, quantity);
        setIsSaving(false);
        if (res.success) {
            onSuccess();
            onClose();
            // Reset
            setQuery('');
            setResults([]);
            setSelectedFood(null);
            setQuantity(100);
        } else {
            alert('Erro ao adicionar alimento');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-primary/5">
                    <h3 className="font-bold text-primary-hover">Adicionar Alimento</h3>
                    <button onClick={onClose} className="p-1 hover:bg-primary/10 rounded-full text-primary transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 overflow-y-auto min-h-[300px]">
                    {!selectedFood ? (
                        <>
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                                <input
                                    type="text"
                                    placeholder="Buscar alimento (ex: Frango, Arroz)..."
                                    className="w-full pl-10 p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    autoFocus
                                />
                            </div>

                            {loading && <div className="text-center py-8 text-gray-400"><Loader2 className="animate-spin inline mr-2" /> Buscando...</div>}

                            <div className="space-y-2">
                                {results.map(food => (
                                    <button
                                        key={food.id}
                                        onClick={() => setSelectedFood(food)}
                                        className="w-full text-left p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all group"
                                    >
                                        <div className="font-bold text-gray-800 group-hover:text-primary-hover">{food.name}</div>
                                        <div className="text-xs text-gray-500 mt-1 flex gap-3">
                                            <span>🔥 {food.calories}kcal</span>
                                            <span>🥩 P: {food.protein}g</span>
                                            <span>🥔 C: {food.carbs}g</span>
                                            <span>🥑 G: {food.fat}g</span>
                                            <span className="text-gray-400">({food.base_qty} {food.base_unit})</span>
                                        </div>
                                    </button>
                                ))}
                                {!loading && query.length >= 2 && results.length === 0 && (
                                    <div className="text-center py-8 text-gray-400">Nenhum alimento encontrado.</div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <h4 className="font-bold text-lg text-gray-800 mb-1">{selectedFood.name}</h4>
                                <div className="text-sm text-gray-500 mb-4">
                                    Valor nutricional base ({selectedFood.base_qty}{selectedFood.base_unit})
                                </div>
                                <div className="grid grid-cols-4 gap-2 text-center">
                                    <div className="bg-white p-2 rounded shadow-sm">
                                        <div className="text-xs text-gray-400 uppercase font-bold">Kcal</div>
                                        <div className="font-bold text-gray-800">{selectedFood.calories}</div>
                                    </div>
                                    <div className="bg-white p-2 rounded shadow-sm">
                                        <div className="text-xs text-gray-400 uppercase font-bold">Prot</div>
                                        <div className="font-bold text-primary">{selectedFood.protein}g</div>
                                    </div>
                                    <div className="bg-white p-2 rounded shadow-sm">
                                        <div className="text-xs text-gray-400 uppercase font-bold">Carb</div>
                                        <div className="font-bold text-blue-600">{selectedFood.carbs}g</div>
                                    </div>
                                    <div className="bg-white p-2 rounded shadow-sm">
                                        <div className="text-xs text-gray-400 uppercase font-bold">Gord</div>
                                        <div className="font-bold text-amber-600">{selectedFood.fat}g</div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-gray-700">Quantidade ({selectedFood.base_unit})</label>
                                <input
                                    type="number"
                                    value={quantity}
                                    onChange={e => setQuantity(Number(e.target.value))}
                                    className="w-full text-center text-3xl font-bold p-4 rounded-xl border-2 border-primary/20 focus:border-primary outline-none text-primary bg-white"
                                    min="0"
                                    autoFocus
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setSelectedFood(null)}
                                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                                >
                                    Voltar
                                </button>
                                <button
                                    onClick={handleAdd}
                                    disabled={isSaving}
                                    className="flex-1 py-3 bg-primary hover:bg-primary-hover text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" /> : <Plus size={20} />}
                                    Adicionar
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
