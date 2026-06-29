"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Award,
  BookOpen,
  Languages,
  MapPin,
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  Star,
  Heart,
  School,
  FileBadge,
  Zap,
  Target,
  ChevronRight,
  Sparkles,
  User,
  BarChart3,
  Trophy,
  Flame,
} from "lucide-react";

/* ============================================================
   FICHA ACADÉMICA CMA - VERSIÓN ULTRA DINÁMICA
   Fundación Centro Mariana de Alfabetización
   Colores exactos del sitio web oficial
   ============================================================ */

// ── PALETA DE COLORES OFICIAL CMA ──
const COLORS = {
  primary: "#8BC34A",      // Verde lima del header
  primaryDark: "#689F38",   // Verde oscuro del footer
  primaryDarker: "#33691E", // Verde muy oscuro para textos
  accent: "#FF9800",        // Naranja del botón "Aula virtual"
  accentLight: "#FFB74D",   // Naranja claro
  text: "#2E7D32",        // Verde oscuro para títulos
  textDark: "#1B5E20",    // Verde más oscuro
  textBody: "#424242",      // Gris oscuro para body
  bg: "#F1F8E9",          // Verde muy pálido para fondos
  cardBg: "#FFFFFF",
  border: "#DCEDC8",
  white: "#FFFFFF",
};

// ── DATOS ──
const datosRendimiento = [
  { nombre: "Ciencias", valor: 40, color: COLORS.primaryDark },
  { nombre: "Humanidades", valor: 35, color: COLORS.accent },
  { nombre: "Idiomas", valor: 25, color: COLORS.primaryDarker },
];

const calificacionesPorSemestre = [
  { semestre: "2024-I", promedio: 4.2, materias: 6 },
  { semestre: "2024-II", promedio: 4.5, materias: 6 },
  { semestre: "2025-I", promedio: 4.7, materias: 7 },
  { semestre: "2025-II", promedio: 4.8, materias: 7 },
];

const logros = [
  { titulo: "Mención de Honor", anio: "2025", icono: Trophy, color: COLORS.accent },
  { titulo: "Beca al Mérito CMA", anio: "2024", icono: Star, color: COLORS.primaryDark },
  { titulo: "Proyecto Social", anio: "2025", icono: Heart, color: COLORS.primaryDarker },
  { titulo: "Liderazgo Estudiantil", anio: "2025", icono: Zap, color: COLORS.accent },
];

const habilidades = [
  { nombre: "Inglés", nivel: "C1 - Avanzado", porcentaje: 85 },
  { nombre: "Excel / Paquete Office", nivel: "Avanzado", porcentaje: 90 },
  { nombre: "Programación (Python)", nivel: "Intermedio", porcentaje: 60 },
  { nombre: "Trabajo en Equipo", nivel: "Destacado", porcentaje: 95 },
];

const datosPersonales = {
  nombre: "Simón Alejandro Restrepo",
  programa: "Bachillerato Académico - Fundación CMA",
  estado: "Activo",
  nivel: "Grado 11°",
  sede: "Centro Mariana de Alfabetización",
  ubicacion: "Medellín, Colombia",
  email: "simon.restrepo@fundacioncma.org.co",
  telefono: "+57 300 000 0000",
  ingreso: "Febrero 2024",
};

// ── COMPONENTES AUXILIARES ──

function AnimatedCounter({ target, duration = 2, suffix = "" }: { target: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = target;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(parseFloat(start.toFixed(1)));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, target, duration]);

  return (
    <span ref={ref}>
      {count.toFixed(1)}{suffix}
    </span>
  );
}

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full opacity-20"
          style={{
            width: Math.random() * 20 + 8,
            height: Math.random() * 20 + 8,
            backgroundColor: i % 3 === 0 ? COLORS.accent : COLORS.primary,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, Math.random() * 30 - 15, 0],
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.3, 0.15],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
}

function AnimatedProgressBar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="w-full bg-[#DCEDC8] rounded-full h-3 overflow-hidden">
      <motion.div
        className="h-full rounded-full relative"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={isInView ? { width: `${value}%` } : { width: 0 }}
        transition={{ duration: 1.2, delay, ease: "easeOut" }}
      >
        <motion.div
          className="absolute inset-0 bg-white/30"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
    </div>
  );
}

function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setRotateX((y - centerY) / 20);
    setRotateY((centerX - x) / 20);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000 }}
      animate={{ rotateX, rotateY }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {children}
    </motion.div>
  );
}

// ── COMPONENTE PRINCIPAL ──

export default function FichaAcademicaCMA() {
  const [activeTab, setActiveTab] = useState<"general" | "historial" | "habilidades">("general");
  const [hoveredSemester, setHoveredSemester] = useState<number | null>(null);

  return (
    <div className="min-h-screen p-3 md:p-6 font-sans" style={{ backgroundColor: COLORS.bg }}>

      {/* ========== HEADER ========== */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-6xl mx-auto rounded-3xl shadow-2xl overflow-hidden relative"
        style={{ backgroundColor: COLORS.primary }}
      >
        <FloatingParticles />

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

        <div className="relative px-6 py-10 md:px-12 md:py-14">
          <div className="flex flex-col lg:flex-row items-center gap-8">

            {/* Avatar animado */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
              className="relative"
            >
              <motion.div
                className="w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-2xl border-4 border-white"
                style={{ backgroundColor: COLORS.accent }}
                animate={{ boxShadow: [
                  `0 0 0 0px ${COLORS.accent}40`,
                  `0 0 0 20px ${COLORS.accent}00`,
                  `0 0 0 0px ${COLORS.accent}40`,
                ]}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {datosPersonales.nombre.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </motion.div>
              <motion.div
                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: COLORS.primaryDark }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
            </motion.div>

            {/* Info del estudiante */}
            <div className="text-center lg:text-left flex-1 text-white">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center lg:justify-start gap-2 mb-2"
              >
                <School className="w-5 h-5" style={{ color: COLORS.accentLight }} />
                <span className="text-sm font-bold tracking-widest uppercase" style={{ color: COLORS.accentLight }}>
                  Fundación Centro Mariana de Alfabetización
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-3xl md:text-4xl font-extrabold mb-2"
              >
                {datosPersonales.nombre}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-white/80 text-base md:text-lg mb-4"
              >
                {datosPersonales.programa}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap justify-center lg:justify-start gap-3"
              >
                {[
                  { icon: GraduationCap, label: datosPersonales.nivel },
                  { icon: TrendingUp, label: datosPersonales.estado, color: "#81C784" },
                  { icon: Calendar, label: `Ingreso: ${datosPersonales.ingreso}` },
                ].map((item, i) => (
                  <motion.span
                    key={i}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md"
                    style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                  >
                    <item.icon className="w-4 h-4" style={{ color: item.color || COLORS.accentLight }} />
                    {item.label}
                  </motion.span>
                ))}
              </motion.div>
            </div>

            {/* Promedio general animado */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", delay: 1, stiffness: 150 }}
              className="relative"
            >
              <div
                className="w-36 h-36 md:w-44 md:h-44 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl"
                style={{ backgroundColor: COLORS.white, borderColor: COLORS.accent }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-dashed"
                  style={{ borderColor: COLORS.primary }}
                />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: COLORS.text }}>
                  Promedio
                </span>
                <span className="text-5xl md:text-6xl font-black" style={{ color: COLORS.accent }}>
                  <AnimatedCounter target={4.6} duration={2.5} />
                </span>
                <span className="text-xs text-gray-400">/ 5.0</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ========== TABS NAVIGATOR ========== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="max-w-6xl mx-auto mt-6 flex justify-center"
      >
        <div className="inline-flex bg-white rounded-2xl p-1.5 shadow-lg gap-1">
          {([
            { key: "general", label: "Vista General", icon: BarChart3 },
            { key: "historial", label: "Historial", icon: Calendar },
            { key: "habilidades", label: "Habilidades", icon: Zap },
          ] as const).map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300"
              style={{
                backgroundColor: activeTab === tab.key ? COLORS.primary : "transparent",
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
          {activeTab === "general" && (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* Columna izquierda */}
              <div className="lg:col-span-5 space-y-5">

                {/* Datos personales */}
                <TiltCard>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 shadow-lg border-2"
                    style={{ borderColor: COLORS.border }}
                  >
                    <h2 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                      <User className="w-5 h-5" style={{ color: COLORS.accent }} />
                      Datos del Estudiante
                    </h2>
                    <div className="space-y-3">
                      {[
                        { icon: MapPin, label: "Sede", value: datosPersonales.sede },
                        { icon: MapPin, label: "Ubicación", value: datosPersonales.ubicacion },
                        { icon: Mail, label: "Correo", value: datosPersonales.email },
                        { icon: Phone, label: "Teléfono", value: datosPersonales.telefono },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 + i * 0.1 }}
                          whileHover={{ x: 5 }}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F1F8E9] transition-colors cursor-default"
                        >
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${COLORS.primary}20` }}
                          >
                            <item.icon className="w-4 h-4" style={{ color: COLORS.primaryDark }} />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">{item.label}</p>
                            <p className="font-semibold text-sm" style={{ color: COLORS.textBody }}>{item.value}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </TiltCard>

                {/* Logros */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Trophy className="w-5 h-5" style={{ color: COLORS.accent }} />
                    Logros Destacados
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {logros.map((logro, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 + idx * 0.1, type: "spring" }}
                        whileHover={{ scale: 1.05, y: -5 }}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-default transition-all"
                        style={{ borderColor: COLORS.border, backgroundColor: `${logro.color}08` }}
                      >
                        <motion.div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: logro.color }}
                          whileHover={{ rotate: [0, -10, 10, 0] }}
                          transition={{ duration: 0.5 }}
                        >
                          <logro.icono className="w-6 h-6 text-white" />
                        </motion.div>
                        <p className="font-bold text-sm text-center" style={{ color: COLORS.textBody }}>{logro.titulo}</p>
                        <span className="text-xs px-2 py-1 rounded-full text-white font-bold" style={{ backgroundColor: logro.color }}>
                          {logro.anio}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Columna derecha */}
              <div className="lg:col-span-7 space-y-5">
                {/* Gráfico de rendimiento */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <h2 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                    <Target className="w-5 h-5" style={{ color: COLORS.accent }} />
                    Rendimiento por Área
                  </h2>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-full md:w-1/2 h-60 relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={datosRendimiento}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="valor"
                            stroke="none"
                            animationBegin={500}
                            animationDuration={1500}
                          >
                            {datosRendimiento.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip
                            formatter={(value: any, name: any) => {
                              const val = typeof value === 'number' ? value : (Number(value) || 0);
                              const nm = typeof name === 'string' ? name : String(name ?? '');
                              return [`${val}%`, nm];
                            }}
                            contentStyle={{
                              borderRadius: "12px",
                              border: `2px solid ${COLORS.border}`,
                              fontSize: "13px",
                              fontWeight: "bold",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      {/* Centro del donut */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="text-center">
                          <span className="text-3xl font-black" style={{ color: COLORS.accent }}>
                            <AnimatedCounter target={100} duration={2} suffix="%" />
                          </span>
                          <p className="text-xs text-gray-400">Total</p>
                        </div>
                      </div>
                    </div>
                    <div className="w-full md:w-1/2 space-y-4">
                      {datosRendimiento.map((item, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + idx * 0.15 }}
                          whileHover={{ scale: 1.02 }}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F1F8E9] transition-colors"
                        >
                          <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <span className="font-bold text-sm" style={{ color: COLORS.textBody }}>{item.nombre}</span>
                              <span className="font-black text-sm" style={{ color: item.color }}>{item.valor}%</span>
                            </div>
                            <AnimatedProgressBar value={item.valor} color={item.color} delay={0.6 + idx * 0.2} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Frase de perfil */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 }}
                  className="rounded-2xl p-8 text-center relative overflow-hidden shadow-lg"
                  style={{ backgroundColor: COLORS.primaryDark }}
                >
                  <motion.div
                    className="absolute top-0 left-0 w-full h-1"
                    style={{ backgroundColor: COLORS.accent }}
                    animate={{ scaleX: [0, 1, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Heart className="w-8 h-8 mx-auto mb-4" style={{ color: COLORS.accent }} />
                  </motion.div>
                  <p className="text-white/90 text-base md:text-lg italic leading-relaxed font-medium">
                    "Estudiante comprometido con la transformación social a través de la educación.
                    Enfocado en el análisis de datos y proyectos de alto impacto comunitario
                    dentro de la Fundación CMA."
                  </p>
                  <div className="mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: COLORS.accentLight }}>
                    Perfil del Estudiante
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ─── VISTA HISTORIAL ─── */}
          {activeTab === "historial" && (
            <motion.div
              key="historial"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {calificacionesPorSemestre.map((sem, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 40, rotateX: -15 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: idx * 0.15, type: "spring", stiffness: 100 }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    boxShadow: `0 20px 40px ${COLORS.primary}30`,
                  }}
                  onMouseEnter={() => setHoveredSemester(idx)}
                  onMouseLeave={() => setHoveredSemester(null)}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2 text-center relative overflow-hidden cursor-default"
                  style={{ borderColor: COLORS.border }}
                >
                  {/* Fondo decorativo */}
                  <motion.div
                    className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10"
                    style={{ backgroundColor: COLORS.primary }}
                    animate={{ 
                      scale: hoveredSemester === idx ? 2 : 1,
                      opacity: hoveredSemester === idx ? 0.2 : 0.1,
                    }}
                    transition={{ duration: 0.5 }}
                  />

                  <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: COLORS.text }}>
                    {sem.semestre}
                  </p>
                  <motion.p
                    className="text-5xl font-black mb-2"
                    style={{ color: COLORS.accent }}
                    animate={{ scale: hoveredSemester === idx ? 1.1 : 1 }}
                  >
                    <AnimatedCounter target={sem.promedio} duration={2} />
                  </motion.p>
                  <div className="w-full bg-[#DCEDC8] rounded-full h-3 mb-3 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: COLORS.primary }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(sem.promedio / 5) * 100}%` }}
                      transition={{ duration: 1.5, delay: 0.3 + idx * 0.2, ease: "easeOut" }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">{sem.materias} materias cursadas</p>

                  <motion.div
                    className="mt-4 flex items-center justify-center gap-1 text-xs font-bold"
                    style={{ color: COLORS.primaryDark }}
                    animate={{ x: hoveredSemester === idx ? 5 : 0 }}
                  >
                    Ver detalle <ChevronRight className="w-3 h-3" />
                  </motion.div>
                </motion.div>
              ))}

              {/* Tarjeta resumen */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
                className="md:col-span-2 lg:col-span-4 bg-white rounded-2xl p-6 shadow-lg border-2"
                style={{ borderColor: COLORS.border }}
              >
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
                  <BarChart3 className="w-5 h-5" style={{ color: COLORS.accent }} />
                  Evolución del Promedio
                </h3>
                <div className="flex items-end gap-3 h-40 px-4">
                  {calificacionesPorSemestre.map((sem, idx) => {
                    const height = (sem.promedio / 5) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                        <motion.div
                          className="w-full rounded-t-xl relative"
                          style={{ 
                            backgroundColor: idx === calificacionesPorSemestre.length - 1 ? COLORS.accent : COLORS.primary,
                            height: `${height}%`,
                            minHeight: "20px",
                          }}
                          initial={{ height: 0 }}
                          animate={{ height: `${height}%` }}
                          transition={{ duration: 1, delay: 0.8 + idx * 0.2, type: "spring" }}
                        >
                          <motion.span
                            className="absolute -top-8 left-1/2 -translate-x-1/2 font-bold text-sm"
                            style={{ color: COLORS.text }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 + idx * 0.2 }}
                          >
                            {sem.promedio}
                          </motion.span>
                        </motion.div>
                        <span className="text-xs font-bold text-gray-500">{sem.semestre}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* ─── VISTA HABILIDADES ─── */}
          {activeTab === "habilidades" && (
            <motion.div
              key="habilidades"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4 }}
              className="max-w-3xl mx-auto space-y-5"
            >
              {habilidades.map((hab, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.15, type: "spring", stiffness: 100 }}
                  whileHover={{ scale: 1.02, x: 10 }}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2"
                  style={{ borderColor: COLORS.border }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <motion.div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${COLORS.primary}15` }}
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <Flame className="w-6 h-6" style={{ color: COLORS.primaryDark }} />
                      </motion.div>
                      <div>
                        <p className="font-bold text-base" style={{ color: COLORS.text }}>{hab.nombre}</p>
                        <p className="text-xs text-gray-400">{hab.nivel}</p>
                      </div>
                    </div>
                    <motion.span
                      className="text-2xl font-black"
                      style={{ color: COLORS.accent }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                    >
                      <AnimatedCounter target={hab.porcentaje} duration={2} suffix="%" />
                    </motion.span>
                  </div>
                  <AnimatedProgressBar 
                    value={hab.porcentaje} 
                    color={hab.porcentaje >= 90 ? COLORS.accent : hab.porcentaje >= 70 ? COLORS.primaryDark : COLORS.primary} 
                    delay={0.3 + idx * 0.2}
                  />
                </motion.div>
              ))}

              {/* Certificaciones */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                {[
                  { titulo: "Certificación Office", estado: "Completado", icono: FileBadge },
                  { titulo: "Inglés B2 → C1", estado: "En progreso", icono: Languages },
                  { titulo: "Programación Web", estado: "Pendiente", icono: Zap },
                ].map((cert, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -5, scale: 1.03 }}
                    className="bg-white rounded-2xl p-5 shadow-lg border-2 text-center"
                    style={{ borderColor: COLORS.border }}
                  >
                    <motion.div
                      className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center"
                      style={{ 
                        backgroundColor: cert.estado === "Completado" ? `${COLORS.primary}20` : 
                                        cert.estado === "En progreso" ? `${COLORS.accent}20` : "#f5f5f5",
                      }}
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 3, repeat: Infinity, delay: idx }}
                    >
                      <cert.icono className="w-7 h-7" style={{ 
                        color: cert.estado === "Completado" ? COLORS.primaryDark : 
                               cert.estado === "En progreso" ? COLORS.accent : "#9e9e9e",
                      }} />
                    </motion.div>
                    <p className="font-bold text-sm mb-1" style={{ color: COLORS.text }}>{cert.titulo}</p>
                    <span 
                      className="text-xs px-3 py-1 rounded-full font-bold"
                      style={{ 
                        backgroundColor: cert.estado === "Completado" ? `${COLORS.primary}20` : 
                                        cert.estado === "En progreso" ? `${COLORS.accent}20` : "#f5f5f5",
                        color: cert.estado === "Completado" ? COLORS.primaryDark : 
                               cert.estado === "En progreso" ? COLORS.accent : "#9e9e9e",
                      }}
                    >
                      {cert.estado}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========== FOOTER ========== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="max-w-6xl mx-auto mt-8 rounded-2xl shadow-lg px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3"
        style={{ backgroundColor: COLORS.primaryDark }}
      >
        <div className="flex items-center gap-2 text-sm text-white/80">
          <Heart className="w-4 h-4" style={{ color: COLORS.accent }} />
          <span>Fundación Centro Mariana de Alfabetización</span>
          <span className="hidden md:inline">•</span>
          <span className="hidden md:inline">Medellín, Colombia</span>
        </div>
        <div className="text-xs text-white/50">
          Ficha generada el {new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" })}
        </div>
      </motion.div>
    </div>
  );
}
