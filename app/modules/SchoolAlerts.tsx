import database from '../data/database.json';
import { AlertCircle } from 'lucide-react';

interface SchoolAlertProps {
  selectedSchool: string;
}

export default function SchoolAlerts({ selectedSchool }: SchoolAlertProps) {
  const schoolData = database.alerts_by_school.find(
    (s) => s.school_name.toLowerCase() === selectedSchool.toLowerCase()
  );

  if (!schoolData || schoolData.critical_subjects.length === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 my-6">
      <div className="flex items-center gap-2 text-amber-800 font-bold mb-3">
        <AlertCircle className="w-5 h-5 text-amber-600" />
        <h3>Alerta Pedagógica — Foco en Institución</h3>
      </div>
      <p className="text-sm text-amber-700 mb-4">
        Nuestros estudiantes en esta institución muestran debilidades en las siguientes asignaturas:
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {schoolData.critical_subjects.map((sub) => (
          <div key={sub.subject} className="bg-white p-3 rounded-lg shadow-sm border-l-4 border-amber-500">
            <span className="block text-xs text-gray-500 font-medium uppercase tracking-wider">{sub.subject}</span>
            <span className="text-lg font-bold text-gray-800">Promedio: {sub.average}</span>
          </div>
        ))}
      </div>
    </div>
  );
}