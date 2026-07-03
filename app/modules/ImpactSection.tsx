'use client';

import React, { useMemo } from 'react';
import database from '../data/database.json';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Target, ShieldAlert, Sparkles, TrendingUp, TrendingDown, Award, AlertTriangle } from 'lucide-react';

interface CmaImpactSectionProps {
  selectedSchool: string;
}

export default function CmaImpactSection({ selectedSchool }: CmaImpactSectionProps) {
  const META_EXCELENCIA = 4.5;
  const MEDIA_NACIONAL_COLOMBIA = 3.0;

  // 1. CÁLCULO DINÁMICO DE MÉTRICAS SEGÚN LA INSTITUCIÓN SELECCIONADA
  const schoolMetrics = useMemo(() => {
    // Si no hay colegio seleccionado, usamos la metadata global del JSON
    if (!selectedSchool) {
      const globalAvg = database.foundation_metadata?.global_foundation_average ?? null;
      return {
        name: "la Fundación (Global)",
        shortName: "Fundación CMA",
        promedio: globalAvg,
        textContext: "toda la población de beneficiarios en la región",
        studentCount: database.students?.length ?? 0
      };
    }

    // Filtramos los estudiantes pertenecientes al colegio seleccionado
    const schoolStudents = database.students?.filter(s => s.school === selectedSchool) ?? [];
    if (schoolStudents.length === 0) {
      return {
        name: selectedSchool,
        shortName: selectedSchool.replace('Institución Educativa ', 'I.E. '),
        promedio: null,
        textContext: "esta sede",
        studentCount: 0
      };
    }

    const validAverages = schoolStudents
      .map(s => s.metrics?.student_average)
      .filter((avg): avg is number => avg !== null && avg !== undefined);

    const calculatedAverage = validAverages.length > 0
      ? Math.round((validAverages.reduce((sum, avg) => sum + avg, 0) / validAverages.length) * 100) / 100
      : null;

    const shortName = selectedSchool.replace('Institución Educativa ', 'I.E. ');

    return {
      name: shortName,
      shortName,
      promedio: calculatedAverage,
      textContext: `los jóvenes matriculados en la sede ${shortName}`,
      studentCount: schoolStudents.length
    };
  }, [selectedSchool]);

  // 2. MATRIZ DE ENFOQUE ADAPTADA POR COLEGIO
  const priorityData = useMemo(() => {
    // Si no hay filtro, tomamos las alertas globales del JSON
    if (!selectedSchool) {
      const globalSubjects = database.alerts_global?.critical_subjects ?? [];
      return globalSubjects.map(item => {
        const promedio = item.global_average;
        const brecha = Math.max(0, META_EXCELENCIA - promedio);
        const indiceFoco = brecha * (item.failing_students_percentage / 10);
        return {
          subject: item.subject,
          shortName: item.subject.length > 14 
            ? item.subject.substring(0, 12) + '...' 
            : item.subject,
          promedio: roundToTwo(promedio),
          brecha: roundToTwo(brecha),
          prioridadScore: roundToTwo(indiceFoco),
          failingPct: item.failing_students_percentage
        };
      }).sort((a, b) => b.prioridadScore - a.prioridadScore);
    }

    // Si hay un colegio seleccionado, calculamos la prioridad real basándonos en sus estudiantes
    const schoolStudents = database.students?.filter(s => s.school === selectedSchool) ?? [];
    const subjectsMap: Record<string, { sum: number; count: number; lowGradesCount: number }> = {};

    schoolStudents.forEach(student => {
      const subjectsPerformance = student.metrics?.subjects_performance;
      if (!Array.isArray(subjectsPerformance)) return;

      subjectsPerformance.forEach((sub: any) => {
        if (!sub?.subject_name || typeof sub.grade !== 'number') return;
        if (!subjectsMap[sub.subject_name]) {
          subjectsMap[sub.subject_name] = { sum: 0, count: 0, lowGradesCount: 0 };
        }
        subjectsMap[sub.subject_name].sum += sub.grade;
        subjectsMap[sub.subject_name].count += 1;
        if (sub.grade < 3.5) {
          subjectsMap[sub.subject_name].lowGradesCount += 1;
        }
      });
    });

    return Object.keys(subjectsMap).map(subject => {
      const data = subjectsMap[subject];
      const promedio = Math.round((data.sum / data.count) * 100) / 100;
      const brecha = Math.max(0, META_EXCELENCIA - promedio);
      const porcentajeRiesgo = (data.lowGradesCount / data.count) * 100;
      const indiceFoco = brecha * (porcentajeRiesgo / 10 || 1);

      return {
        subject,
        shortName: subject.length > 14 ? subject.substring(0, 12) + '...' : subject,
        promedio: roundToTwo(promedio),
        brecha: roundToTwo(brecha),
        prioridadScore: roundToTwo(indiceFoco),
        failingPct: roundToTwo(porcentajeRiesgo)
      };
    }).sort((a, b) => b.prioridadScore - a.prioridadScore).slice(0, 8);
  }, [selectedSchool]);

  function roundToTwo(num: number) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  const getBarColor = (score: number) => {
    if (score > 1.5) return '#EF4444';
    if (score > 0.8) return '#F59E0B';
    return '#3B82F6';
  };

  const getStatusLabel = (score: number) => {
    if (score > 1.5) return 'Crítico';
    if (score > 0.8) return 'Medio';
    return 'Estable';
  };

  const getStatusIcon = (score: number) => {
    if (score > 1.5) return <AlertTriangle className="w-3.5 h-3.5 text-red-500" />;
    if (score > 0.8) return <TrendingDown className="w-3.5 h-3.5 text-amber-500" />;
    return <TrendingUp className="w-3.5 h-3.5 text-blue-500" />;
  };

  // Métricas adicionales
  const criticalCount = priorityData.filter(p => p.prioridadScore > 1.5).length;
  const mediumCount = priorityData.filter(p => p.prioridadScore > 0.8 && p.prioridadScore <= 1.5).length;

  // Estado vacío
  if (!database.students?.length) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-gray-400" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Análisis de Rendimiento</h2>
            <p className="text-sm text-gray-500">No hay datos de estudiantes disponibles para este análisis.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* TARJETA DE CONTEXTO VARIABLE */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 p-6 sm:p-8 rounded-2xl text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles className="w-40 h-40" />
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full inline-flex items-center gap-1.5">
              <Award className="w-3 h-3" />
              Reporte de Enfoque Territorial: {schoolMetrics.shortName}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Análisis de Rendimiento frente a la Media Nacional
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Evaluación del impacto del programa de acompañamiento multimedial específicamente en 
              <span className="font-bold text-white"> {schoolMetrics.name}</span>. 
              La gráfica y el plan estratégico inferior se han recalculado en tiempo real para reflejar las fortalezas y brechas de esta sede.
              {schoolMetrics.studentCount > 0 && (
                <span className="text-blue-300"> Muestreo de {schoolMetrics.studentCount} estudiantes.</span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-md text-center w-full lg:w-auto min-w-[280px]">
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Media CO</span>
              <span className="text-xl sm:text-2xl font-mono font-bold text-slate-400">{MEDIA_NACIONAL_COLOMBIA.toFixed(1)}</span>
            </div>
            <div className="border-l border-white/10 pl-2 sm:pl-4">
              <span className="block text-[10px] uppercase font-bold text-blue-300 tracking-wider">Promedio Sede</span>
              <span className="text-xl sm:text-2xl font-mono font-bold text-green-400">
                {schoolMetrics.promedio !== null ? schoolMetrics.promedio.toFixed(2) : 'N/D'}
              </span>
            </div>
            <div className="border-l border-white/10 pl-2 sm:pl-4">
              <span className="block text-[10px] uppercase font-bold text-amber-400 tracking-wider">Meta CMA</span>
              <span className="text-xl sm:text-2xl font-mono font-bold text-amber-400">{META_EXCELENCIA.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* DETALLE GRAFICO Y DISCURSO DINÁMICO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* GRÁFICA MUTABLE */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <Target className="w-5 h-5 text-red-500" />
              <h3 className="text-lg font-bold text-gray-900">
                Urgencia de Refuerzo Pedagógico en {schoolMetrics.shortName}
              </h3>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Muestra el Índice de Foco de esta sede. Las barras más altas representan las asignaturas donde los estudiantes están más lejos del {META_EXCELENCIA} y registran mayores dificultades.
            </p>
          </div>

          {priorityData.length > 0 ? (
            <div className="h-72 w-full my-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={priorityData} 
                  margin={{ top: 10, right: 10, left: -20, bottom: priorityData.length > 8 ? 40 : 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis 
                    dataKey="shortName" 
                    tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 500 }} 
                    interval={0}
                    angle={priorityData.length > 8 ? -45 : 0}
                    textAnchor={priorityData.length > 8 ? 'end' : 'middle'}
                    height={priorityData.length > 8 ? 50 : 30}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} domain={[0, 'auto']} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                    contentStyle={{ 
                      borderRadius: '8px', 
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      fontSize: '12px'
                    }}
                    formatter={(value: any) => {
                      const status = getStatusLabel(value);
                      return [`${value} pts (${status})`, 'Índice de Foco'];
                    }}
                    labelFormatter={(label, items) => {
                      const item = items?.[0]?.payload;
                      return item?.subject || label;
                    }}
                  />
                  <Bar 
                    dataKey="prioridadScore" 
                    radius={[4, 4, 0, 0]} 
                    barSize={priorityData.length > 10 ? 22 : priorityData.length > 6 ? 30 : 40}
                  >
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(entry.prioridadScore)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-gray-400 text-sm">
              No hay datos de asignaturas para esta sede.
            </div>
          )}

          {/* Métricas rápidas */}
          {priorityData.length > 0 && (
            <div className="grid grid-cols-3 gap-3 text-center border-t border-gray-100 pt-4">
              <div className="bg-gray-50 rounded-lg p-2">
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Materias</span>
                <span className="text-sm font-bold text-gray-900">{priorityData.length}</span>
              </div>
              <div className="bg-red-50 rounded-lg p-2">
                <span className="text-[10px] text-red-600 uppercase font-bold tracking-wider block">Críticas</span>
                <span className="text-sm font-bold text-red-600">{criticalCount}</span>
              </div>
              <div className="bg-amber-50 rounded-lg p-2">
                <span className="text-[10px] text-amber-600 uppercase font-bold tracking-wider block">Medio</span>
                <span className="text-sm font-bold text-amber-600">{mediumCount}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
            <span>Muestreo directo sobre la base de datos de {schoolMetrics.name}</span>
            {selectedSchool && (
              <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[10px]">
                Filtro activo
              </span>
            )}
          </div>
        </div>

        {/* RESUMEN DISCURSIVO VARIABLE */}
        <div className="lg:col-span-5 bg-slate-50 p-6 rounded-xl border border-gray-200 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold text-indigo-950 uppercase tracking-wider block">Diagnóstico de Aula</span>

            <div className="text-gray-700 space-y-3 font-medium text-sm leading-relaxed text-justify">
              <p>
                Al hacer un análisis detallado sobre <strong className="text-gray-900">{schoolMetrics.name}</strong>, encontramos que el &ldquo;Efecto Fundación&rdquo; mantiene a {schoolMetrics.textContext} con un promedio de 
                <strong className="text-green-600"> {schoolMetrics.promedio !== null ? schoolMetrics.promedio : 'N/D'}</strong>.
              </p>
              <p>
                Esto demuestra que el acompañamiento pedagógico en la sede ha logrado blindar a los alumnos contra el rezago histórico de la media nacional ({MEDIA_NACIONAL_COLOMBIA.toFixed(1)}), manteniéndolos en un nivel competitivo.
              </p>
              <p>
                Sin embargo, para consolidar a esta cohorte en el umbral de excelencia de <strong className="text-amber-600">{META_EXCELENCIA}</strong>, la estrategia del cuerpo de tutores no puede ser genérica: debe adaptarse con precisión milimétrica a las falencias específicas descubiertas en sus aulas.
              </p>
            </div>
          </div>

          {/* ALERTA CRÍTICA DINÁMICA DEL COLEGIO */}
          {priorityData.length > 0 ? (
            <div className="mt-6 space-y-3">
              {/* Alerta principal */}
              <div className="bg-white p-4 rounded-lg border-l-4 border-red-500 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Foco de Acción Inmediata</span>
                </div>
                <div className="flex items-start gap-2">
                  {getStatusIcon(priorityData[0].prioridadScore)}
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{priorityData[0].subject}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      Promedio: <strong className="text-gray-700">{priorityData[0].promedio}</strong> — 
                      Brecha: <strong className="text-red-600">-{priorityData[0].brecha}</strong> — 
                      {priorityData[0].failingPct}% en riesgo
                    </p>
                  </div>
                </div>
              </div>

              {/* Segunda alerta si existe */}
              {priorityData[1] && (
                <div className="bg-white p-4 rounded-lg border-l-4 border-amber-500 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">
                    <TrendingDown className="w-4 h-4" />
                    <span>Segunda Prioridad</span>
                  </div>
                  <div className="flex items-start gap-2">
                    {getStatusIcon(priorityData[1].prioridadScore)}
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{priorityData[1].subject}</h4>
                      <p className="text-xs text-gray-500 mt-1">
                        Promedio: <strong className="text-gray-700">{priorityData[1].promedio}</strong> — 
                        Brecha: <strong className="text-amber-600">-{priorityData[1].brecha}</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 bg-green-50 p-4 rounded-lg border border-green-200 text-green-800 text-xs font-semibold flex items-center gap-2">
              <Award className="w-4 h-4" />
              ¡Excelente! Esta institución no registra asignaturas con alertas críticas en este periodo.
            </div>
          )}

        </div>

      </div>
    </div>
  );
}