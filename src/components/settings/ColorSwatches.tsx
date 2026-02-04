'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface ColorOption {
    hex: string;
    name: string;
}

interface ColorSwatchesProps {
    label: string;
    colors: ColorOption[];
    selectedColor: string;
    onColorChange: (color: string) => void;
}

export function ColorSwatches({
    label,
    colors,
    selectedColor,
    onColorChange,
}: ColorSwatchesProps) {
    const [customHex, setCustomHex] = useState(selectedColor);

    // Atualiza o input quando a cor selecionada muda
    React.useEffect(() => {
        setCustomHex(selectedColor);
    }, [selectedColor]);

    const handleCustomChange = (value: string) => {
        // Remove # se digitado
        let hex = value.replace('#', '');
        // Limita a 6 caracteres
        hex = hex.slice(0, 6);
        setCustomHex(`#${hex}`);

        // Se for um hex válido, atualiza
        if (/^[0-9A-Fa-f]{6}$/.test(hex)) {
            onColorChange(`#${hex}`);
        }
    };

    return (
        <div>
            <span className="text-sm font-semibold text-gray-700 block mb-3">
                {label}
            </span>

            {/* Swatches */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
                {colors.map((color) => {
                    const isSelected = color.hex.toLowerCase() === selectedColor.toLowerCase();
                    return (
                        <button
                            key={color.hex}
                            type="button"
                            title={color.name}
                            onClick={() => onColorChange(color.hex)}
                            className={`
                                size-8 rounded-full transition-all hover:scale-110
                                flex items-center justify-center
                                ${isSelected
                                    ? 'ring-2 ring-offset-2 ring-gray-400'
                                    : 'hover:ring-2 hover:ring-offset-2 hover:ring-gray-200'
                                }
                                ${color.hex === '#e2e8f0' ? 'border border-gray-300' : ''}
                            `}
                            style={{ backgroundColor: color.hex }}
                        >
                            {isSelected && (
                                <Check
                                    size={16}
                                    className={
                                        // Usa texto branco ou preto dependendo da luminosidade
                                        isLightColor(color.hex) ? 'text-gray-900' : 'text-white'
                                    }
                                    strokeWidth={3}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Custom Color Picker */}
            <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">Personalizar:</span>
                <div className="relative flex items-center">
                    {/* Color preview circle */}
                    <div
                        className="size-6 rounded-full border border-gray-200 absolute left-2 pointer-events-none"
                        style={{ backgroundColor: selectedColor }}
                    />
                    {/* Hex input */}
                    <input
                        type="text"
                        value={customHex.toUpperCase()}
                        onChange={(e) => handleCustomChange(e.target.value)}
                        className="pl-10 pr-3 py-1.5 w-32 rounded-lg border-gray-200 bg-gray-50 text-sm font-mono uppercase focus:border-primary focus:ring-primary"
                    />
                    {/* Native color picker (hidden) */}
                    <input
                        type="color"
                        value={selectedColor}
                        onChange={(e) => onColorChange(e.target.value)}
                        className="absolute right-2 size-5 rounded cursor-pointer opacity-0"
                        title="Abrir seletor de cores"
                    />
                    <div
                        className="absolute right-2 size-5 rounded border border-gray-300 pointer-events-none"
                        style={{ backgroundColor: selectedColor }}
                    />
                </div>
            </div>
        </div>
    );
}

/**
 * Determina se uma cor hex é clara ou escura
 */
function isLightColor(hex: string): boolean {
    // Remove # se presente
    const color = hex.replace('#', '');

    // Converte para RGB
    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);

    // Calcula luminosidade relativa
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    return luminance > 0.5;
}
