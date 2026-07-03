'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import  WelcomeModal from './modules/welcome';
import database from './data/database.json';
import SchoolAlerts from './modules/SchoolAlerts';
import FocusSubjectsChart from './modules/FocusSubject';
import ImpactSection from './modules/ImpactSection';
import GeneralAnalytics from './modules/GeneralAnalytics';
import { 
  Users, 
  Award, 
  School, 
  TrendingUp, 
  Search, 
  AlertTriangle, 
  Eye 
} from 'lucide-react';
import CmaImpactSection from './modules/ImpactSection';

export default function HomePage() {
  // Estados para el Buscador y Filtros (Bloque 4 y Bloque 2)
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // 1. Datos de Metadatos
  const { total_students_monitored, global_foundation_average, total_schools_monitored } = database.foundation_metadata;

  // Obtener lista única de colegios para los selectores de filtros
  const uniqueSchools = useMemo(() => {
    const schools = database.students.map(s => s.school);
    return Array.from(new Set(schools));
  }, []);

  // Calcular cantidad de estudiantes en "Excelencia" para los KPIs
  const excellenceCount = useMemo(() => {
    return database.students.filter(s => s.academic_status === 'Excelencia').length;
  }, []);

  // 2. Lógica de Filtrado de la Tabla de Estudiantes
  const filteredStudents = useMemo(() => {
    return database.students.filter((student) => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSchool = selectedSchool === '' || student.school === selectedSchool;
      const matchesStatus = selectedStatus === '' || student.academic_status === selectedStatus;
      
      return matchesSearch && matchesSchool && matchesStatus;
    });
  }, [searchTerm, selectedSchool, selectedStatus]);

  return (
    <div className="space-y-8"> 
     <WelcomeModal />  {/* BLOQUE 0: BIENVENIDA Y RESUMEN DE IMPACTO */}
      <CmaImpactSection selectedSchool={selectedSchool} />      {/* BLOQUE 1: METRICAS CLAVE DE IMPACTO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg text-blue-600"><Users className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-gray-500 font-medium block uppercase">Estudiantes Activos</span>
            <span className="text-2xl font-bold text-gray-900">{total_students_monitored}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-lg text-green-600"><TrendingUp className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-gray-500 font-medium block uppercase">Promedio General</span>
            <span className="text-2xl font-bold text-gray-900">{global_foundation_average}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-lg text-purple-600"><School className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-gray-500 font-medium block uppercase">Sedes Impactadas</span>
            <span className="text-2xl font-bold text-gray-900">{total_schools_monitored}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-lg text-amber-600"><Award className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-gray-500 font-medium block uppercase">Casos de Excelencia</span>
            <span className="text-2xl font-bold text-gray-900">{excellenceCount} alu.</span>
          </div>
        </div>
      </div>

      {/* BLOQUE 2: ALERTAS DINÁMICAS POR FILTRO INSTITUCIONAL */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="text-amber-500 w-5 h-5" />
          Diagnóstico Temprano por Institución Educativa
        </h2>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Selecciona una sede para evaluar alertas de dificultad:</label>
        <select 
          value={selectedSchool} 
          onChange={(e) => setSelectedSchool(e.target.value)}
          className="w-full md:w-1/2 p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
        >
          <option value="">-- Ver todas las instituciones --</option>
          {uniqueSchools.map(school => (
            <option key={school} value={school}>{school}</option>
          ))}
        </select>

        {/* Componente que rinde las materias críticas del colegio seleccionado */}
        {selectedSchool && <SchoolAlerts selectedSchool={selectedSchool} />}
      </div>
      {/* BLOQUE 3: ANALÍTICA VISUAL Y ESTADÍSTICA */}
      <GeneralAnalytics />
      <FocusSubjectsChart />
      {/* BLOQUE 4: BUSCADOR Y DIRECTORIO ACTIVO DE ESTUDIANTES */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Directorio y Seguimiento de Beneficiarios</h2>
          
          {/* Inputs de Filtros */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Buscar por nombre o ID..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <select 
                value={selectedStatus} 
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Todos los Estados Académicos</option>
                <option value="Excelencia">Excelencia</option>
                <option value="Satisfactorio">Satisfactorio</option>
                <option value="Seguimiento">Seguimiento</option>
                <option value="Alerta Prioritaria">Alerta Prioritaria</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de Estudiantes */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500">
                <th className="p-4">ID</th>
                <th className="p-4">Estudiante</th>
                <th className="p-4">Institución Sede</th>
                <th className="p-4 text-center">Grado</th>
                <th className="p-4 text-center">Promedio</th>
                <th className="p-4 text-center">Estado</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.student_id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4 font-mono text-xs text-gray-500">{student.student_id}</td>
                    <td className="p-4 font-bold text-gray-900">{student.name}</td>
                    <td className="p-4 text-gray-600 max-w-xs truncate" title={student.school}>{student.school}</td>
                    <td className="p-4 text-center text-gray-600 font-medium">{student.grade_level}</td>
                    <td className="p-4 text-center font-bold text-gray-900">{student.metrics.student_average}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                        student.academic_status === 'Excelencia' ? 'bg-green-50 text-green-700' :
                        student.academic_status === 'Satisfactorio' ? 'bg-blue-50 text-blue-700' :
                        student.academic_status === 'Seguimiento' ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {student.academic_status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <Link 
                        href={`/estudiantes/${student.student_id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver Informe
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400 font-medium">
                    No se encontraron estudiantes que coincidan con los criterios de búsqueda seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}