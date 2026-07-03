'use client';

import React, { useMemo } from 'react';
import database from '../data/database.json';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Target, Lightbulb, TrendingDown, AlertCircle } from 'lucide-react';

export default function FocusSubjectsChart() {
  const META_EXCELENCIA = 4.5;

  // Calcular la prioridad de intervención cruzando la brecha y los estudiantes en riesgo
  const priorityData = useMemo(() => {
    if (!database.alerts_global?.critical_subjects?.length) {
      return [];
    }

    return database.alerts_global.critical_subjects.map(item => {
      const promedio = item.global_average;
      const brecha = Math.max(0, META_EXCELENCIA - promedio);
      const porcentajeRiesgo = item.failing_students_percentage;

      // Fórmula del Índice de Foco: a mayor brecha y mayor % de alumnos afectados, más alta es la prioridad
      const indiceFoco = brecha * (porcentajeRiesgo / 10);

      return {
        subject: item.subject,
        shortName: item.subject.length > 14 
          ? item.subject.substring(0, 12) + '...' 
          : item.subject,
        promedio: roundToTwo(promedio),
        brecha: roundToTwo(brecha),
        alumnosRiesgoPct: porcentajeRiesgo,
        prioridadScore: roundToTwo(indiceFoco),
        totalRecords: item.total_records,
        criticalLevel: item.critical_level
      };
    }).sort((a, b) => b.prioridadScore - a.prioridadScore);
  }, []);

  function roundToTwo(num: number) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  // Función para determinar el color de la barra según el nivel de urgencia del foco
  const getBarColor = (score: number) => {
    if (score > 1.5) return '#EF4444'; // Rojo - Intervención Urgente
    if (score > 0.8) return '#F59E0B'; // Ámbar - Refuerzo Preventivo
    return '#3B82F6'; // Azul - Mantener Monitoreo
  };

  const getStatusLabel = (score: number) => {
    if (score > 1.5) return 'Crítico';
    if (score > 0.8) return 'Medio';
    return 'Estable';
  };

  // Si no hay datos, mostrar estado vacío
  if (priorityData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gray-100 p-2.5 rounded-lg text-gray-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Matriz de Enfoque y Prioridad</h3>
            <p className="text-xs text-gray-500">No hay datos suficientes para generar el análisis de prioridades.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">

      {/* Encabezado del Componente */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-100 p-2.5 rounded-lg text-red-600">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Matriz de Enfoque y Prioridad de Inversión</h3>
            <p className="text-xs text-gray-500">
              Materias ordenadas por el impacto potencial de un refuerzo pedagógico.
              <span className="hidden sm:inline"> Meta institucional: <strong>{META_EXCELENCIA}</strong></span>
            </p>
          </div>
        </div>

        {/* Leyenda de Colores */}
        <div className="flex items-center gap-3 text-xs font-semibold flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full"/> Crítico
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"/> Medio
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"/> Estable
          </span>
        </div>
      </div>

      {/* Grid Interactivo: Gráfico + Insights Rápidos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Gráfico de Barras de Prioridad (Ocupa 2 columnas) */}
        <div className="lg:col-span-2">
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={priorityData} 
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="shortName" 
                  tick={{ fontSize: 10, fill: '#6B7280' }} 
                  interval={0}
                  angle={priorityData.length > 10 ? -45 : 0}
                  textAnchor={priorityData.length > 10 ? 'end' : 'middle'}
                  height={priorityData.length > 10 ? 60 : 30}
                />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    fontSize: '12px'
                  }}
                  formatter={(value: any, name: any, props: any) => {
                    if (name === 'Prioridad') {
                      const status = getStatusLabel(value);
                      return [`${value} pts (${status})`, 'Índice de Foco'];
                    }
                    return [value, name];
                  }}
                  labelFormatter={(label, items) => {
                    const item = items?.[0]?.payload;
                    return item?.subject || label;
                  }}
                />
                <Bar 
                  dataKey="prioridadScore" 
                  name="Prioridad" 
                  radius={[4, 4, 0, 0]} 
                  barSize={priorityData.length > 15 ? 20 : priorityData.length > 8 ? 28 : 36}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getBarColor(entry.prioridadScore)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Métricas rápidas debajo del gráfico */}
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="bg-gray-50 rounded-lg p-2">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Materias</span>
              <span className="text-sm font-bold text-gray-900">{priorityData.length}</span>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Críticas</span>
              <span className="text-sm font-bold text-red-600">
                {priorityData.filter(p => p.prioridadScore > 1.5).length}
              </span>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Mayor brecha</span>
              <span className="text-sm font-bold text-gray-900">{priorityData[0]?.brecha ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Bloque de Plan de Acción Sugerido */}
        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 text-gray-800 font-bold text-sm">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Plan de Acción Recomendado</span>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-gray-600 leading-relaxed">
              Basado en el análisis de {priorityData.length} asignaturas, la fundación debería concentrar sus esfuerzos de tutorías inmediatamente en:
            </p>

            {/* Prioridad #1 */}
            <div className="bg-white p-3 rounded-lg border border-red-200 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Prioridad #1 — {getStatusLabel(priorityData[0].prioridadScore)}</span>
              </div>
              <span className="text-sm font-bold text-gray-900 block">{priorityData[0].subject}</span>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-500">
                <span>Promedio: <strong className="text-gray-700">{priorityData[0].promedio}</strong></span>
                <span>Brecha: <strong className="text-red-600">-{priorityData[0].brecha}</strong></span>
                <span className="col-span-2">
                  <TrendingDown className="w-3 h-3 inline mr-1 text-red-500"/>
                  {priorityData[0].alumnosRiesgoPct}% de estudiantes en riesgo
                </span>
              </div>
            </div>

            {/* Prioridad #2 */}
            {priorityData[1] && (
              <div className="bg-white p-3 rounded-lg border border-amber-200 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Prioridad #2 — {getStatusLabel(priorityData[1].prioridadScore)}</span>
                </div>
                <span className="text-sm font-bold text-gray-900 block">{priorityData[1].subject}</span>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <span>Promedio: <strong className="text-gray-700">{priorityData[1].promedio}</strong></span>
                  <span>Brecha: <strong className="text-amber-600">-{priorityData[1].brecha}</strong></span>
                  <span className="col-span-2">
                    <TrendingDown className="w-3 h-3 inline mr-1 text-amber-500"/>
                    {priorityData[1].alumnosRiesgoPct}% de estudiantes en riesgo
                  </span>
                </div>
              </div>
            )}

            {/* Prioridad #3 (si existe) */}
            {priorityData[2] && (
              <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mb-1">Prioridad #3</span>
                <span className="text-sm font-bold text-gray-900 block">{priorityData[2].subject}</span>
                <span className="text-xs text-gray-500 block mt-1">
                  Promedio {priorityData[2].promedio} — {priorityData[2].alumnosRiesgoPct}% en riesgo
                </span>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}