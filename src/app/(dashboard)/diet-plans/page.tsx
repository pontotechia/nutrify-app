import DietPlanPage from '@/components/diet-plans/plan-form';
import { getMyPatients } from './actions';

export default async function DietPlansRoute() {
    const patientsRes = await getMyPatients();
    const patients = patientsRes.success ? patientsRes.data : [];

    return <DietPlanPage patients={patients} />;
}