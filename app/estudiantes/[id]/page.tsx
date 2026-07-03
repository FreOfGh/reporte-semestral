'use client';

import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import database from '../../data/database.json';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Award, TrendingUp, TrendingDown, Calendar,
  MapPin, School, Star, AlertTriangle, ChevronLeft, BookOpen,
  Target, Zap, ArrowUpRight, ArrowDownRight, Minus
} from 'lucide-react';
import Link from 'next/link';

/* ============================================================
   FICHA ACADÉMICA CMA - VERSIÓN DINÁMICA CON DATABASE.JSON
   Fundación Centro Mariana de Alfabetización
   ============================================================ */

// ── PALETA DE COLORES OFICIAL CMA ──
const COLORS = {
  primary: "#8BC34A",
  primaryDark: "#689F38",
  primaryDarker: "#33691E",
  accent: "#FF9800",
  accentLight: "#FFB74D",
  text: "#2E7D32",
  textDark: "#1B5E20",
  textBody: "#424242",
  bg: "#F1F8E9",
  cardBg: "#FFFFFF",
  border: "#DCEDC8",
  white: "#FFFFFF",
  red: "#EF4444",
  amber: "#F59E0B",
  blue: "#3B82F6",
  green: "#10B981",
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string; icon: any }> = {
  'Excelencia': { color: COLORS.green, bg: '#ECFDF5', label: 'Excelencia', icon: Star },
  'Satisfactorio': { color: COLORS.blue, bg: '#EFF6FF', label: 'Satisfactorio', icon: TrendingUp },
  'Seguimiento': { color: COLORS.amber, bg: '#FFFBEB', label: 'Seguimiento', icon: Minus },
  'Alerta Prioritaria': { color: COLORS.red, bg: '#FEF2F2', label: 'Alerta', icon: AlertTriangle },
  'Sin Datos': { color: '#94A3B8', bg: '#F8FAFC', label: 'Sin Datos', icon: Minus },
};

// ── COMPONENTES AUXILIARES ──

function AnimatedCounter({ target, duration = 1.5, suffix = '', decimals = 1 }: { 
  target: number; duration?: number; suffix?: string; decimals?: number 
}) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);

  React.useEffect(() => {
    if (hasAnimated) return;
    setHasAnimated(true);
    let start = 0;
    const end = target;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(parseFloat(start.toFixed(decimals)));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [target, duration, decimals, hasAnimated]);

  return <span>{count.toFixed(decimals)}{suffix}</span>;
}

function AnimatedProgressBar({ value, color, delay = 0, max = 5 }: { 
  value: number; color: string; delay?: number; max?: number 
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full bg-[#DCEDC8] rounded-full h-3 overflow-hidden">
      <motion.div
        className="h-full rounded-full relative"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.2, delay, ease: "easeOut" }}
      />
    </div>
  );
}

// ── COMPONENTE PRINCIPAL ──

export default function FichaAcademicaCMA() {
  const params = useParams();
  const studentId = params?.id ? parseInt(params.id as string, 10) : null;
  const [activeTab, setActiveTab] = useState<'general' | 'materias' | 'comparativa'>('general');

  // Buscar estudiante en la base de datos
  const student = useMemo(() => {
    if (!studentId) return null;
    return database.students.find(s => s.student_id === studentId) || null;
  }, [studentId]);

  // Si no hay estudiante, mostrar estado vacío
  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.bg }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 shadow-lg text-center max-w-md mx-4"
        >
          <AlertTriangle className="w-12 h-12 mx-auto mb-4" style={{ color: COLORS.amber }} />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Estudiante no encontrado</h2>
          <p className="text-sm text-gray-500 mb-4">
            No se encontró un estudiante con ID <strong>#{studentId}</strong> en la base de datos.
          </p>
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: COLORS.primary }}
          >
            <ChevronLeft className="w-4 h-4" />
            Volver al directorio
          </Link>
        </motion.div>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[student.academic_status] || STATUS_CONFIG['Sin Datos'];
  const StatusIcon = statusConfig.icon;

  // Calcular métricas del estudiante
  const subjects = student.metrics.subjects_performance || [];
  const totalSubjects = subjects.length;
  const approvedSubjects = subjects.filter(s => s.grade >= 3.5).length;
  const failedSubjects = subjects.filter(s => s.grade < 3.5).length;
  const bestSubject = subjects.length > 0 
    ? subjects.reduce((max, s) => s.grade > max.grade ? s : max, subjects[0])
    : null;
  const worstSubject = subjects.length > 0
    ? subjects.reduce((min, s) => s.grade < min.grade ? s : min, subjects[0])
    : null;
  const average = student.metrics.student_average ?? 0;
  const groupAvg = student.metrics.group_average;
  const rank = student.metrics.rank;

  // Datos para gráfico de rendimiento por área
  const subjectCategories: Record<string, string> = {
    'Ciencias Naturales': 'Ciencias',
    'Ciencias Sociales': 'Humanidades',
    'Humanidades': 'Humanidades',
    'Español': 'Humanidades',
    'Ingles': 'Idiomas',
    'Lectura': 'Idiomas',
    'Matemáticas': 'Ciencias',
    'Geomería': 'Ciencias',
    'Estadisticas y finanzas': 'Ciencias',
    'Tecnología e Informática': 'Tecnología',
    'Educación Física': 'Artes',
    'Educación Artistica': 'Artes',
    'Dibujo Técnico': 'Artes',
    'Educación Religiosa': 'Valores',
    'Etica y valores': 'Valores',
    'Catedra de la Paz': 'Valores',
    'Emprendimiento': 'Valores',
    'Investigación': 'Ciencias',
    'Ebanisteria': 'Artes',
    'Formación Pedagogica': 'Humanidades',
    'Orientación electricidad 1': 'Tecnología',
  };

  const categoryData = useMemo(() => {
    const cats: Record<string, { sum: number; count: number }> = {};
    subjects.forEach(sub => {
      const cat = subjectCategories[sub.subject_name] || 'Otros';
      if (!cats[cat]) cats[cat] = { sum: 0, count: 0 };
      cats[cat].sum += sub.grade;
      cats[cat].count += 1;
    });
    return Object.entries(cats).map(([name, data]) => ({
      name,
      valor: Math.round((data.sum / data.count) * 10) / 10,
      count: data.count,
    }));
  }, [subjects]);

  const categoryColors: Record<string, string> = {
    'Ciencias': COLORS.primaryDark,
    'Humanidades': COLORS.accent,
    'Idiomas': '#3B82F6',
    'Tecnología': '#8B5CF6',
    'Artes': '#EC4899',
    'Valores': '#10B981',
    'Otros': '#94A3B8',
  };

  // Datos para gráfico de barras de materias
  const subjectBarData = useMemo(() => {
    return [...subjects]
      .sort((a, b) => b.grade - a.grade)
      .map(s => ({
        name: s.subject_name.length > 18 ? s.subject_name.substring(0, 16) + '...' : s.subject_name,
        fullName: s.subject_name,
        nota: s.grade,
        color: s.grade >= 4.5 ? COLORS.green : s.grade >= 4.0 ? COLORS.blue : s.grade >= 3.5 ? COLORS.amber : COLORS.red,
      }));
  }, [subjects]);

  // Comparativa con el grupo
  const diffFromGroup = groupAvg !== null && groupAvg !== undefined ? average - groupAvg : null;

  return (
    <div className="min-h-screen p-3 md:p-6 font-sans" style={{ backgroundColor: COLORS.bg }}>

      {/* ========== HEADER ========== */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-6xl mx-auto rounded-3xl shadow-2xl overflow-hidden relative"
        style={{ backgroundColor: COLORS.primary }}
      >
        {/* Patrón decorativo */}
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative px-6 py-8 md:px-12 md:py-10">
          {/* Botón volver */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-4"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-white/80 hover:text-white text-sm font-medium transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Volver al directorio
            </Link>
          </motion.div>

          <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-8">

            {/* Avatar con iniciales */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
              className="relative"
            >
              <motion.div
                className="w-28 h-28 md:w-36 md:h-36 rounded-full flex items-center justify-center text-white text-4xl md:text-5xl font-bold shadow-2xl border-4 border-white"
                style={{ backgroundColor: statusConfig.color }}
                animate={{ boxShadow: [
                  `0 0 0 0px ${statusConfig.color}40`,
                  `0 0 0 20px ${statusConfig.color}00`,
                  `0 0 0 0px ${statusConfig.color}40`,
                ]}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {student.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </motion.div>
              <motion.div
                className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full flex items-center justify-center border-2 border-white"
                style={{ backgroundColor: COLORS.accent }}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <StatusIcon className="w-5 h-5 text-white" />
              </motion.div>
            </motion.div>

            {/* Info del estudiante */}
            <div className="text-center lg:text-left flex-1 text-white">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-center lg:justify-start gap-2 mb-2"
              >
                <School className="w-4 h-4" style={{ color: COLORS.accentLight }} />
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color: COLORS.accentLight }}>
                  {student.school.replace('Institución Educativa ', 'I.E. ')}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-2xl md:text-4xl font-extrabold mb-1"
              >
                {student.name}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-white/70 text-sm md:text-base mb-4"
              >
                ID #{student.student_id} • {student.grade_level !== 'No especificado' && student.grade_level !== 'No informa' 
                  ? `${student.grade_level}` 
                  : 'Grado no especificado'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap justify-center lg:justify-start gap-2"
              >
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md"
                  style={{ backgroundColor: statusConfig.color + '30', color: COLORS.white, border: `1px solid ${statusConfig.color}60` }}
                >
                  <StatusIcon className="w-3.5 h-3.5" />
                  {student.academic_status}
                </span>
                {rank && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md bg-white/15">
                    <Award className="w-3.5 h-3.5" style={{ color: COLORS.accentLight }} />
                    Puesto {rank}° en el grupo
                  </span>
                )}
                {groupAvg !== null && groupAvg !== undefined && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md bg-white/15">
                    <TrendingUp className="w-3.5 h-3.5" style={{ color: COLORS.accentLight }} />
                    Grupo promedio: {groupAvg}
                  </span>
                )}
              </motion.div>
            </div>

            {/* Promedio general animado */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", delay: 0.8, stiffness: 150 }}
              className="relative"
            >
              <div
                className="w-32 h-32 md:w-40 md:h-40 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl"
                style={{ backgroundColor: COLORS.white, borderColor: statusConfig.color }}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: COLORS.text }}>
                  Promedio
                </span>
                <span className="text-4xl md:text-5xl font-black" style={{ color: statusConfig.color }}>
                  <AnimatedCounter target={average} duration={2} />
                </span>
                <span className="text-xs text-gray-400">/ 5.0</span>
              </div>
              {diffFromGroup !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
                  style={{ 
                    backgroundColor: diffFromGroup >= 0 ? '#ECFDF5' : '#FEF2F2',
                    color: diffFromGroup >= 0 ? COLORS.green : COLORS.red,
                  }}
                >
                  {diffFromGroup >= 0 ? '+' : ''}{diffFromGroup.toFixed(1)} vs grupo
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ========== TABS NAVIGATOR ========== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="max-w-6xl mx-auto mt-6 flex justify-center"
      >
        <div className="inline-flex bg-white rounded-2xl p-1.5 shadow-lg gap-1">
          {([
            { key: 'general' as const, label: 'Vista General', icon: Target },
            { key: 'materias' as const, label: 'Materias', icon: BookOpen },
            { key: 'comparativa' as const, label: 'Comparativa', icon: TrendingUp },
          ]).map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300"
              style={{
                backgroundColor: activeTab === tab.key ? COLORS.primary : 'transparent',
                color: activeTab === tab.key ? COLORS.white : COLORS.textBody,
              }}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ========== CONTENIDO DINÁMICO ========== */}
      <div className="max-w-6xl mx-auto mt-6">
        <AnimatePresence mode="wait">

          {/* ─── VISTA GENERAL ─── */}
          {activeTab === 'general' && (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* Columna izquierda - Métricas */}
              <div className="lg:col-span-4 space-y-4">
                {/* KPIs rápidos */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl p-5 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Zap className="w-4 h-4" style={{ color: COLORS.accent }} />
                    Resumen Académico
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 rounded-xl" style={{ backgroundColor: COLORS.primary + '10' }}>
                      <span className="text-2xl font-black" style={{ color: COLORS.primaryDark }}>{totalSubjects}</span>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Materias</p>
                    </div>
                    <div className="text-center p-3 rounded-xl" style={{ backgroundColor: COLORS.green + '10' }}>
                      <span className="text-2xl font-black" style={{ color: COLORS.green }}>{approvedSubjects}</span>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Aprobadas</p>
                    </div>
                    <div className="text-center p-3 rounded-xl" style={{ backgroundColor: COLORS.red + '10' }}>
                      <span className="text-2xl font-black" style={{ color: COLORS.red }}>{failedSubjects}</span>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">En riesgo</p>
                    </div>
                    <div className="text-center p-3 rounded-xl" style={{ backgroundColor: COLORS.accent + '10' }}>
                      <span className="text-2xl font-black" style={{ color: COLORS.accent }}>
                        {totalSubjects > 0 ? Math.round((approvedSubjects / totalSubjects) * 100) : 0}%
                      </span>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Tasa aprobación</p>
                    </div>
                  </div>
                </motion.div>

                {/* Mejor y peor materia */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-5 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-base mb-3 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Star className="w-4 h-4" style={{ color: COLORS.accent }} />
                    Destacados
                  </h2>
                  {bestSubject && (
                    <div className="mb-3 p-3 rounded-xl" style={{ backgroundColor: '#ECFDF5' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-green-700 uppercase">Mejor nota</span>
                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                      </div>
                      <p className="font-bold text-sm text-gray-900">{bestSubject.subject_name}</p>
                      <p className="text-lg font-black text-green-600">{bestSubject.grade}</p>
                    </div>
                  )}
                  {worstSubject && (
                    <div className="p-3 rounded-xl" style={{ backgroundColor: failedSubjects > 0 ? '#FEF2F2' : '#FEF3C7' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs font-bold uppercase ${worstSubject.grade < 3.5 ? 'text-red-700' : 'text-amber-700'}`}>
                          {worstSubject.grade < 3.5 ? 'Necesita refuerzo' : 'Menor nota'}
                        </span>
                        <ArrowDownRight className={`w-4 h-4 ${worstSubject.grade < 3.5 ? 'text-red-600' : 'text-amber-600'}`} />
                      </div>
                      <p className="font-bold text-sm text-gray-900">{worstSubject.subject_name}</p>
                      <p className={`text-lg font-black ${worstSubject.grade < 3.5 ? 'text-red-600' : 'text-amber-600'}`}>
                        {worstSubject.grade}
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* Información del colegio */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-2xl p-5 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-base mb-3 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <MapPin className="w-4 h-4" style={{ color: COLORS.accent }} />
                    Información Institucional
                  </h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: COLORS.primary + '20' }}>
                        <School className="w-4 h-4" style={{ color: COLORS.primaryDark }} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Institución</p>
                        <p className="font-semibold text-sm text-gray-700">{student.school}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: COLORS.primary + '20' }}>
                        <GraduationCap className="w-4 h-4" style={{ color: COLORS.primaryDark }} />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Grado</p>
                        <p className="font-semibold text-sm text-gray-700">{student.grade_level}</p>
                      </div>
                    </div>
                    {groupAvg !== null && groupAvg !== undefined && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: COLORS.primary + '20' }}>
                          <TrendingUp className="w-4 h-4" style={{ color: COLORS.primaryDark }} />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold">Promedio del grupo</p>
                          <p className="font-semibold text-sm text-gray-700">{groupAvg} / 5.0</p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Columna derecha - Gráficos */}
              <div className="lg:col-span-8 space-y-4">
                {/* Gráfico de rendimiento por área */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Target className="w-4 h-4" style={{ color: COLORS.accent }} />
                    Rendimiento por Área de Conocimiento
                  </h2>
                  {categoryData.length > 0 ? (
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="w-full md:w-1/2 h-56 relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={4}
                              dataKey="valor"
                              stroke="none"
                              animationBegin={300}
                              animationDuration={1200}
                            >
                              {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={categoryColors[entry.name] || '#94A3B8'} />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              formatter={(value: any, name: any) => {
                                return [`Promedio: ${value}`, name];
                              }}
                              contentStyle={{
                                borderRadius: '12px',
                                border: `2px solid ${COLORS.border}`,
                                fontSize: '13px',
                                fontWeight: 'bold',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="text-center">
                            <span className="text-2xl font-black" style={{ color: COLORS.accent }}>
                              {average.toFixed(1)}
                            </span>
                            <p className="text-[10px] text-gray-400">Global</p>
                          </div>
                        </div>
                      </div>
                      <div className="w-full md:w-1/2 space-y-3">
                        {categoryData.map((item, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + idx * 0.1 }}
                            className="flex items-center gap-3"
                          >
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: categoryColors[item.name] || '#94A3B8' }} />
                            <div className="flex-1">
                              <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-gray-700">{item.name}</span>
                                <span className="font-black text-sm" style={{ color: categoryColors[item.name] || '#94A3B8' }}>
                                  {item.valor}
                                </span>
                              </div>
                              <AnimatedProgressBar 
                                value={item.valor} 
                                color={categoryColors[item.name] || '#94A3B8'} 
                                delay={0.5 + idx * 0.15}
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="h-56 flex items-center justify-center text-gray-400 text-sm">
                      No hay datos de materias disponibles.
                    </div>
                  )}
                </motion.div>

                {/* Frase motivacional según estado */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="rounded-2xl p-6 text-center relative overflow-hidden shadow-lg"
                  style={{ backgroundColor: statusConfig.color }}
                >
                  <motion.div
                    className="absolute top-0 left-0 w-full h-1"
                    style={{ backgroundColor: COLORS.accent }}
                    animate={{ scaleX: [0, 1, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  <Award className="w-8 h-8 mx-auto mb-3 text-white/90" />
                  <p className="text-white/90 text-sm md:text-base italic leading-relaxed font-medium">
                    {student.academic_status === 'Excelencia' 
                      ? "¡Excelente desempeño! Tu dedicación y esfuerzo se reflejan en resultados sobresalientes. Sigue así, eres un ejemplo para tus compañeros."
                      : student.academic_status === 'Satisfactorio'
                      ? "Buen trabajo. Estás en el camino correcto. Con un poco más de esfuerzo puedes alcanzar la excelencia."
                      : student.academic_status === 'Seguimiento'
                      ? "Estás progresando, pero hay áreas que necesitan atención. La Fundación CMA está aquí para apoyarte en tu proceso de mejora."
                      : "Es momento de actuar. Con el acompañamiento de la Fundación CMA y tu dedicación, puedes superar estas dificultades. ¡No estás solo!"}
                  </p>
                  <div className="mt-3 text-xs font-bold uppercase tracking-widest text-white/70">
                    {student.academic_status} — Fundación CMA
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ─── VISTA MATERIAS ─── */}
          {activeTab === 'materias' && (
            <motion.div
              key="materias"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Gráfico de barras horizontales */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-lg border-2"
                style={{ borderColor: COLORS.border }}
              >
                <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                  <BookOpen className="w-4 h-4" style={{ color: COLORS.accent }} />
                  Ranking de Materias
                </h2>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={subjectBarData}
                      margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
                      <XAxis type="number" domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: '#6B7280', fontSize: 11 }} />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        tick={{ fontSize: 10, fill: '#374151' }} 
                        width={140} 
                      />
                      <RechartsTooltip
                        formatter={(value: any) => [`Nota: ${value} / 5.0`, '']}
                        labelFormatter={(label, items) => items?.[0]?.payload?.fullName || label}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #E5E7EB',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      />
                      <Bar dataKey="nota" radius={[0, 4, 4, 0]} barSize={18}>
                        {subjectBarData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Lista detallada de materias */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.sort((a, b) => b.grade - a.grade).map((sub, idx) => {
                  const color = sub.grade >= 4.5 ? COLORS.green : sub.grade >= 4.0 ? COLORS.blue : sub.grade >= 3.5 ? COLORS.amber : COLORS.red;
                  const bgColor = sub.grade >= 4.5 ? '#ECFDF5' : sub.grade >= 4.0 ? '#EFF6FF' : sub.grade >= 3.5 ? '#FFFBEB' : '#FEF2F2';
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + idx * 0.05 }}
                      whileHover={{ y: -3, scale: 1.02 }}
                      className="bg-white rounded-xl p-4 shadow-md border-2"
                      style={{ borderColor: `${color}30` }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm text-gray-800 truncate flex-1 mr-2">{sub.subject_name}</span>
                        <span 
                          className="text-lg font-black"
                          style={{ color }}
                        >
                          {sub.grade}
                        </span>
                      </div>
                      <AnimatedProgressBar value={sub.grade} color={color} delay={0.2 + idx * 0.05} />
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] text-gray-400 font-medium">
                          {sub.grade >= 4.5 ? 'Excelente' : sub.grade >= 4.0 ? 'Bueno' : sub.grade >= 3.5 ? 'Regular' : 'Necesita refuerzo'}
                        </span>
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                          style={{ backgroundColor: bgColor, color }}
                        >
                          {sub.grade >= 3.5 ? 'Aprobado' : 'En riesgo'}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ─── VISTA COMPARATIVA ─── */}
          {activeTab === 'comparativa' && (
            <motion.div
              key="comparativa"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Comparación con el grupo */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-lg border-2"
                style={{ borderColor: COLORS.border }}
              >
                <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                  <TrendingUp className="w-4 h-4" style={{ color: COLORS.accent }} />
                  Comparativa: Estudiante vs Grupo
                </h2>

                {groupAvg !== null && groupAvg !== undefined ? (
                  <div className="space-y-6">
                    {/* Barras comparativas */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-bold text-gray-700">Promedio del Estudiante</span>
                          <span className="text-sm font-black" style={{ color: statusConfig.color }}>{average.toFixed(2)}</span>
                        </div>
                        <AnimatedProgressBar value={average} color={statusConfig.color} delay={0.2} />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-bold text-gray-700">Promedio del Grupo</span>
                          <span className="text-sm font-black text-gray-500">{groupAvg}</span>
                        </div>
                        <AnimatedProgressBar value={groupAvg} color="#94A3B8" delay={0.4} />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-bold text-gray-700">Meta Fundación CMA</span>
                          <span className="text-sm font-black" style={{ color: COLORS.accent }}>4.5</span>
                        </div>
                        <AnimatedProgressBar value={4.5} color={COLORS.accent} delay={0.6} />
                      </div>
                    </div>

                    {/* Diferencia */}
                    <div 
                      className="p-4 rounded-xl text-center"
                      style={{ 
                        backgroundColor: diffFromGroup && diffFromGroup >= 0 ? '#ECFDF5' : '#FEF2F2',
                      }}
                    >
                      <p className="text-xs text-gray-500 uppercase font-bold mb-1">Diferencia con el grupo</p>
                      <p className={`text-2xl font-black ${diffFromGroup && diffFromGroup >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {diffFromGroup && diffFromGroup >= 0 ? '+' : ''}{diffFromGroup?.toFixed(2) || '0.00'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {diffFromGroup && diffFromGroup >= 0 
                          ? 'Estás por encima del promedio de tu grupo. ¡Felicitaciones!' 
                          : 'Estás por debajo del promedio. Con esfuerzo puedes superarlo.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    No hay datos del promedio del grupo para esta institución.
                  </div>
                )}
              </motion.div>

              {/* Posición en el grupo */}
              {rank && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Award className="w-4 h-4" style={{ color: COLORS.accent }} />
                    Posición en el Grupo
                  </h2>
                  <div className="flex items-center justify-center gap-8">
                    <div className="text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.4, stiffness: 200 }}
                        className="w-24 h-24 rounded-full flex items-center justify-center border-4 mx-auto mb-2"
                        style={{ borderColor: rank <= 3 ? COLORS.amber : COLORS.primary, backgroundColor: COLORS.bg }}
                      >
                        <span className="text-3xl font-black" style={{ color: rank <= 3 ? COLORS.amber : COLORS.primaryDark }}>
                          {rank}
                        </span>
                      </motion.div>
                      <p className="text-xs text-gray-500 uppercase font-bold">Puesto</p>
                    </div>
                    <div className="text-left space-y-2">
                      <p className="text-sm text-gray-700">
                        <span className="font-bold">{student.name}</span> ocupa el puesto 
                        <span className="font-black" style={{ color: rank <= 3 ? COLORS.amber : COLORS.primaryDark }}> #{rank}</span> dentro de su grupo.
                      </p>
                      <p className="text-xs text-gray-500">
                        {rank === 1 
                          ? '¡Eres el mejor del grupo! Sigue liderando con el ejemplo.' 
                          : rank <= 3 
                          ? '¡Estás en el podio! Muy cerca de ser el primero.' 
                          : rank <= 10 
                          ? 'Buena posición. Con constancia puedes llegar al top 3.' 
                          : 'Hay espacio para mejorar. El esfuerzo dará resultados.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Resumen de estado */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                <div className="bg-white rounded-xl p-5 shadow-md border-2 text-center" style={{ borderColor: `${COLORS.green}30` }}>
                  <GraduationCap className="w-8 h-8 mx-auto mb-2" style={{ color: COLORS.green }} />
                  <p className="text-2xl font-black" style={{ color: COLORS.green }}>{approvedSubjects}</p>
                  <p className="text-xs text-gray-500 uppercase font-bold">Materias aprobadas</p>
                  <p className="text-[10px] text-gray-400 mt-1">Nota ≥ 3.5</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-md border-2 text-center" style={{ borderColor: `${COLORS.amber}30` }}>
                  <Target className="w-8 h-8 mx-auto mb-2" style={{ color: COLORS.amber }} />
                  <p className="text-2xl font-black" style={{ color: COLORS.amber }}>
                    {subjects.filter(s => s.grade >= 4.5).length}
                  </p>
                  <p className="text-xs text-gray-500 uppercase font-bold">Con excelencia</p>
                  <p className="text-[10px] text-gray-400 mt-1">Nota ≥ 4.5</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-md border-2 text-center" style={{ borderColor: `${COLORS.red}30` }}>
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2" style={{ color: COLORS.red }} />
                  <p className="text-2xl font-black" style={{ color: COLORS.red }}>{failedSubjects}</p>
                  <p className="text-xs text-gray-500 uppercase font-bold">En riesgo</p>
                  <p className="text-[10px] text-gray-400 mt-1">Nota &lt; 3.5</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========== FOOTER ========== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="max-w-6xl mx-auto mt-8 rounded-2xl shadow-lg px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3"
        style={{ backgroundColor: COLORS.primaryDark }}
      >
        <div className="flex items-center gap-2 text-sm text-white/80">
          <School className="w-4 h-4" style={{ color: COLORS.accent }} />
          <span>Fundación Centro Mariano de Alfabetización</span>
        </div>
        <div className="text-xs text-white/50">
          Ficha generada el {new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </motion.div>
    </div>
  );
}