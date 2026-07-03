'use client';

import React, { useMemo } from 'react';
import database from '../data/database.json';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ReferenceLine
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, School, AlertTriangle } from 'lucide-react';

export default function GeneralAnalytics() {
  const META_FUNDACION = 4.5;

  // 1. Gráfico de Asignaturas Básicas con Meta de 4.5
  const subjectData = useMemo(() => {
    if (!database.alerts_global?.critical_subjects?.length) return [];

    return database.alerts_global.critical_subjects.map(item => ({
      name: item.subject.length > 12 
        ? item.subject.substring(0, 12) + '...' 
        : item.subject,
      fullName: item.subject,
      'Promedio CMA': item.global_average,
      'Meta Fundación': META_FUNDACION
    }));
  }, []);

  // 2. Gráfico de Torta (Distribución del Estado Académico)
  const pieData = useMemo(() => {
    if (!database.students?.length) return [];

    const counts = database.students.reduce((acc: Record<string, number>, student) => {
      const status = student.academic_status || 'Sin Datos';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(counts).map(status => ({
      name: status,
      value: counts[status]
    })).sort((a, b) => b.value - a.value);
  }, []);

  // 3. Gráfico de Barras Horizontales (Estudiantes por Colegio)
  const schoolVolumeData = useMemo(() => {
    if (!database.students?.length) return [];

    const counts = database.students.reduce((acc: Record<string, number>, student) => {
      const school = student.school || 'Desconocido';
      acc[school] = (acc[school] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(counts).map(school => ({
      name: school.replace('Institución Educativa ', 'I.E. ')
        .substring(0, 28) + (school.length > 28 ? '...' : ''),
      fullName: school,
      'Estudiantes Atendidos': counts[school]
    })).sort((a, b) => b['Estudiantes Atendidos'] - a['Estudiantes Atendidos']);
  }, []);

  // Métricas resumen
  const summaryMetrics = useMemo(() => {
    if (!database.students?.length) return null;

    const total = database.students.length;
    const excelencia = database.students.filter(s => s.academic_status === 'Excelencia').length;
    const alerta = database.students.filter(s => s.academic_status === 'Alerta Prioritaria').length;
    const satisfactorio = database.students.filter(s => s.academic_status === 'Satisfactorio').length;

    return {
      total,
      excelencia,
      alerta,
      satisfactorio,
      excelenciaPct: ((excelencia / total) * 100).toFixed(1),
      alertaPct: ((alerta / total) * 100).toFixed(1),
      satisfactorioPct: ((satisfactorio / total) * 100).toFixed(1)
    };
  }, []);

  // Paleta de colores semafóricos e institucionales
  const COLORS: Record<string, string> = {
    'Excelencia': '#10B981',
    'Satisfactorio': '#3B82F6',
    'Seguimiento': '#F59E0B',
    'Alerta Prioritaria': '#EF4444',
    'Sin Datos': '#94A3B8'
  };

  const STATUS_LABELS: Record<string, string> = {
    'Excelencia': 'Excelencia',
    'Satisfactorio': 'Satisfactorio',
    'Seguimiento': 'Seguimiento',
    'Alerta Prioritaria': 'Alerta',
    'Sin Datos': 'Sin Datos'
  };

  // Custom tooltip para PieChart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const total = pieData.reduce((sum, item) => sum + item.value, 0);
      const pct = ((data.value / total) * 100).toFixed(1);
      return (
        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg text-xs">
          <p className="font-bold text-gray-900 mb-1">{data.name}</p>
          <p className="text-gray-600">{data.value} estudiantes</p>
          <p className="font-semibold text-gray-800">{pct}% del total</p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip para BarChart de materias
  const CustomSubjectTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0]?.payload;
      return (
        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-lg text-xs">
          <p className="font-bold text-gray-900 mb-1">{item?.fullName || label}</p>
          <p className="text-blue-600 font-semibold">Promedio: {item?.['Promedio CMA']}</p>
          <p className="text-red-500 font-semibold">Meta: {META_FUNDACION}</p>
          <p className="text-gray-500 mt-1">
            Brecha: {Math.max(0, META_FUNDACION - (item?.['Promedio CMA'] || 0)).toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  // Estado vacío
  if (!database.students?.length && !database.alerts_global?.critical_subjects?.length) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-gray-400" />
          <h2 className="text-xl font-bold text-gray-900">Mapeo Estadístico y Analítica Visual</h2>
        </div>
        <p className="text-sm text-gray-500">No hay datos disponibles para generar los análisis.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="border-b border-gray-200 pb-2">
        <h2 className="text-xl font-bold text-gray-900">Mapeo Estadístico y Analítica Visual</h2>
        <p className="text-sm text-gray-500">
          Monitoreo de objetivos institucionales basados en la meta de excelencia ({META_FUNDACION}).
        </p>
      </div>

      {/* Métricas resumen rápidas */}
      {summaryMetrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
            <span className="text-[10px] text-green-700 uppercase font-bold tracking-wider block">Excelencia</span>
            <span className="text-lg font-bold text-green-800">{summaryMetrics.excelencia}</span>
            <span className="text-xs text-green-600 block">{summaryMetrics.excelenciaPct}%</span>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <span className="text-[10px] text-blue-700 uppercase font-bold tracking-wider block">Satisfactorio</span>
            <span className="text-lg font-bold text-blue-800">{summaryMetrics.satisfactorio}</span>
            <span className="text-xs text-blue-600 block">{summaryMetrics.satisfactorioPct}%</span>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
            <span className="text-[10px] text-yellow-700 uppercase font-bold tracking-wider block">Seguimiento</span>
            <span className="text-lg font-bold text-yellow-800">
              {database.students.filter(s => s.academic_status === 'Seguimiento').length}
            </span>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            <span className="text-[10px] text-red-700 uppercase font-bold tracking-wider block">Alerta</span>
            <span className="text-lg font-bold text-red-800">{summaryMetrics.alerta}</span>
            <span className="text-xs text-red-600 block">{summaryMetrics.alertaPct}%</span>
          </div>
        </div>
      )}

      {/* Fila Superior: Rendimiento de Materias y Semáforo de Riesgo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* GRÁFICO 1: COMPARATIVO DE MATERIAS VS META 4.5 */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
              Rendimiento General vs Meta Institucional
            </h3>
          </div>

          {subjectData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={subjectData} 
                  margin={{ top: 10, right: 10, left: -20, bottom: subjectData.length > 10 ? 40 : 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 10, fill: '#6B7280' }} 
                    interval={0}
                    angle={subjectData.length > 10 ? -45 : 0}
                    textAnchor={subjectData.length > 10 ? 'end' : 'middle'}
                    height={subjectData.length > 10 ? 50 : 30}
                  />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: '#6B7280', fontSize: 11 }} />
                  <Tooltip content={<CustomSubjectTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar 
                    dataKey="Promedio CMA" 
                    fill="#2563EB" 
                    radius={[4, 4, 0, 0]} 
                    barSize={subjectData.length > 15 ? 18 : subjectData.length > 8 ? 24 : 32}
                  />
                  <ReferenceLine 
                    y={META_FUNDACION} 
                    stroke="#EF4444" 
                    strokeDasharray="5 5" 
                    label={{ 
                      value: `Meta: ${META_FUNDACION}`, 
                      fill: '#EF4444', 
                      position: 'insideTopRight', 
                      fontSize: 11, 
                      fontWeight: 'bold' 
                    }} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-400 text-sm">
              No hay datos de asignaturas disponibles.
            </div>
          )}
        </div>

        {/* GRÁFICO 2: DISTRIBUCIÓN DEL ESTADO ACADÉMICO */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-1">
            <PieChartIcon className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Semáforo de Alumnos</h3>
          </div>
          <p className="text-xs text-gray-500 mb-4">Distribución según el estándar de la fundación.</p>

          {pieData.length > 0 ? (
            <>
              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => {
                        const statusName = typeof name === 'string' ? name : String(name ?? 'Sin Datos');
                        return `${STATUS_LABELS[statusName] || statusName}: ${((percent ?? 0) * 100).toFixed(0)}%`;
                      }}
                      labelLine={false}
                    >
                      {pieData.map((entry) => (
                        <Cell 
                          key={entry.name} 
                          fill={COLORS[entry.name] || '#94A3B8'} 
                          stroke="none"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-4 border-t border-gray-100">
                {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span 
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: COLORS[entry.name] || '#94A3B8' }} 
                    />
                    <span className="text-gray-600 truncate">
                      {STATUS_LABELS[entry.name] || entry.name}: {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              No hay datos de estudiantes disponibles.
            </div>
          )}
        </div>

      </div>

      {/* Fila Inferior: Cobertura por Instituciones */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <School className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
            Volumen de Estudiantes por Institución Educativa
          </h3>
        </div>

        {schoolVolumeData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={schoolVolumeData}
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
                <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 11 }} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 10, fill: '#374151' }} 
                  width={160} 
                />
                <Tooltip 
                  formatter={(value: any) => [`${value} estudiantes`, 'Matriculados']}
                  labelFormatter={(label, items) => items?.[0]?.payload?.fullName || label}
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: '1px solid #E5E7EB',
                    fontSize: '12px'
                  }}
                />
                <Bar 
                  dataKey="Estudiantes Atendidos" 
                  fill="#7C3AED" 
                  radius={[0, 4, 4, 0]} 
                  barSize={schoolVolumeData.length > 12 ? 14 : 18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
            No hay datos de instituciones disponibles.
          </div>
        )}
      </div>
    </div>
  );
}