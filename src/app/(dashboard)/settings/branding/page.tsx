import { BrandingForm } from '@/components/settings/BrandingForm';
import { getTenantBranding } from '@/app/(dashboard)/settings/branding/actions';

export default async function BrandingSettingsPage() {
    // Busca dados do servidor
    const { data, error } = await getTenantBranding();

    // Em caso de erro crítico (ex: DB fora do ar), poderíamos mostrar uma UI de erro
    // Por enquanto, se falhar, data será null e BrandingForm usará valores padrão (se tratado)
    // Mas nossa action já retorna um fallback seguro em 'data' mesmo se não achar tenant

    if (error || !data) {
        // Fallback extremamente seguro caso a action falhe catastroficamente
        return (
            <div className="p-10 text-center">
                <h1 className="text-2xl font-bold text-red-500">Erro ao carregar configurações</h1>
                <p className="text-gray-500 mt-2">{error || 'Não foi possível conectar ao servidor.'}</p>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full max-w-[1440px] mx-auto p-6 lg:p-10">
            {/* Page Header */}
            <div className="flex flex-col gap-2 mb-8">
                <h1 className="text-gray-900 text-3xl lg:text-4xl font-black leading-tight tracking-tight">
                    Configurações de Marca
                </h1>
                <p className="text-gray-500 text-base font-normal">
                    Personalize a aparência do seu painel Nutrify para refletir sua identidade.
                </p>
            </div>

            {/* Form & Preview */}
            <BrandingForm initialData={data} />
        </div>
    );
}
