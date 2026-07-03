'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, BookOpen, Target, TrendingUp, AlertTriangle, Award,
  BarChart3, Users, Lightbulb, ChevronRight, ChevronLeft,
  Sparkles, CheckCircle2
} from 'lucide-react';

/* ============================================================
   MODAL DE BIENVENIDA - GUÍA DE INTERPRETACIÓN DEL INFORME
   Fundación Centro Mariana de Alfabetización
   ============================================================ */

const COLORS = {
  primary: "#8BC34A",
  primaryDark: "#689F38",
  primaryDarker: "#33691E",
  accent: "#FF9800",
  accentLight: "#FFB74D",
  text: "#2E7D32",
  textBody: "#424242",
  bg: "#F1F8E9",
  border: "#DCEDC8",
  white: "#FFFFFF",
  red: "#EF4444",
  amber: "#F59E0B",
  blue: "#3B82F6",
  green: "#10B981",
};

const STATUS_COLORS = {
  'Excelencia': { bg: '#ECFDF5', color: '#10B981', icon: Award },
  'Satisfactorio': { bg: '#EFF6FF', color: '#3B82F6', icon: TrendingUp },
  'Seguimiento': { bg: '#FFFBEB', color: '#F59E0B', icon: AlertTriangle },
  'Alerta Prioritaria': { bg: '#FEF2F2', color: '#EF4444', icon: AlertTriangle },
};

interface WelcomeModalProps {
  onClose?: () => void;
}

const slides = [
  {
    id: 'bienvenida',
    title: 'Bienvenido al Panel de Monitoreo Académico',
    subtitle: 'Fundación Centro Mariano de Alfabetización',
    icon: Sparkles,
    color: COLORS.accent,
    content: (
      <div className="space-y-4 text-center">
        <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: `${COLORS.primary}20` }}>
          <BookOpen className="w-10 h-10" style={{ color: COLORS.primaryDark }} />
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">
          Este panel te permite monitorear el rendimiento académico de los estudiantes 
          beneficiarios de la Fundación CMA en tiempo real. A continuación te explicamos 
          cómo interpretar cada sección del informe.
        </p>
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <span className="px-2 py-1 rounded-md bg-gray-100">59 estudiantes</span>
          <span className="px-2 py-1 rounded-md bg-gray-100">15 instituciones</span>
          <span className="px-2 py-1 rounded-md bg-gray-100">21 asignaturas</span>
        </div>
      </div>
    ),
  },
  {
    id: 'estados',
    title: 'Semáforo de Estados Académicos',
    subtitle: 'Identifica el nivel de cada estudiante de un vistazo',
    icon: Target,
    color: COLORS.primary,
    content: (
      <div className="space-y-3">
        <p className="text-xs text-gray-500 text-center mb-3">
          Cada estudiante se clasifica automáticamente según su promedio general:
        </p>
        {Object.entries(STATUS_COLORS).map(([status, config]) => {
          const Icon = config.icon;
          return (
            <motion.div
              key={status}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{ backgroundColor: config.bg }}
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: config.color + '20' }}>
                <Icon className="w-5 h-5" style={{ color: config.color }} />
              </div>
              <div className="flex-1">
                <span className="font-bold text-sm" style={{ color: config.color }}>{status}</span>
                <p className="text-xs text-gray-600">
                  {status === 'Excelencia' && 'Promedio ≥ 4.5 — Desempeño sobresaliente'}
                  {status === 'Satisfactorio' && 'Promedio 4.0 - 4.4 — Buen rendimiento'}
                  {status === 'Seguimiento' && 'Promedio 3.5 - 3.9 — Requiere atención'}
                  {status === 'Alerta Prioritaria' && 'Promedio < 3.5 — Intervención urgente'}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    ),
  },
  {
    id: 'graficos',
    title: 'Cómo Leer los Gráficos',
    subtitle: 'Interpreta la información visual del panel',
    icon: BarChart3,
    color: COLORS.blue,
    content: (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-3 rounded-xl border-2" style={{ borderColor: COLORS.border }}
          >
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4" style={{ color: COLORS.primaryDark }} />
              <span className="font-bold text-sm text-gray-800">Rendimiento vs Meta 4.5</span>
            </div>
            <p className="text-xs text-gray-500">
              Las barras azules muestran el promedio de cada asignatura. La línea roja punteada 
              representa la <strong>meta de excelencia (4.5)</strong>. Las barras que no llegan a la línea 
              necesitan refuerzo pedagógico.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 rounded-xl border-2" style={{ borderColor: COLORS.border }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4" style={{ color: COLORS.red }} />
              <span className="font-bold text-sm text-gray-800">Matriz de Prioridad</span>
            </div>
            <p className="text-xs text-gray-500">
              El <strong>Índice de Foco</strong> combina la brecha frente a la meta (4.5) y el % de 
              estudiantes en riesgo. <span className="text-red-600 font-bold">Rojo = Crítico</span>, 
              <span className="text-amber-600 font-bold"> Ámbar = Medio</span>, 
              <span className="text-blue-600 font-bold"> Azul = Estable</span>.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-3 rounded-xl border-2" style={{ borderColor: COLORS.border }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4" style={{ color: COLORS.accent }} />
              <span className="font-bold text-sm text-gray-800">Volumen por Institución</span>
            </div>
            <p className="text-xs text-gray-500">
              Barras horizontales que muestran cuántos estudiantes de la Fundación CMA 
              están matriculados en cada colegio. Ordenado de mayor a menor.
            </p>
          </motion.div>
        </div>
      </div>
    ),
  },
  {
    id: 'filtros',
    title: 'Filtros y Navegación',
    subtitle: 'Personaliza la vista según tus necesidades',
    icon: Lightbulb,
    color: COLORS.amber,
    content: (
      <div className="space-y-4">
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white shadow-sm">
              <span className="text-xs font-bold text-blue-600">1</span>
            </div>
            <div>
              <p className="font-bold text-sm text-gray-800">Selecciona una institución</p>
              <p className="text-xs text-gray-500">
                Usa el selector de sede para ver alertas específicas de cada colegio. 
                El análisis de impacto territorial se recalcula automáticamente.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white shadow-sm">
              <span className="text-xs font-bold text-blue-600">2</span>
            </div>
            <div>
              <p className="font-bold text-sm text-gray-800">Filtra por estado académico</p>
              <p className="text-xs text-gray-500">
                En la tabla de estudiantes puedes filtrar por Excelencia, Satisfactorio, 
                Seguimiento o Alerta Prioritaria para enfocar tu atención.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white shadow-sm">
              <span className="text-xs font-bold text-blue-600">3</span>
            </div>
            <div>
              <p className="font-bold text-sm text-gray-800">Ver ficha individual</p>
              <p className="text-xs text-gray-500">
                Haz clic en "Ver Informe" en cualquier estudiante para acceder a su ficha 
                académica completa con gráficos detallados y comparativas.
              </p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'accion',
    title: 'Plan de Acción Recomendado',
    subtitle: 'Cómo usar esta información para mejorar',
    icon: CheckCircle2,
    color: COLORS.green,
    content: (
      <div className="space-y-4">
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl border-l-4" style={{ borderColor: COLORS.red, backgroundColor: '#FEF2F2' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="font-bold text-sm text-red-700">Prioridad 1: Materias en Rojo</span>
            </div>
            <p className="text-xs text-gray-600">
              Concentrar tutorías inmediatas en las asignaturas con Índice de Foco Crítico. 
              Estas tienen la mayor brecha frente a la meta y el mayor % de estudiantes en riesgo.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl border-l-4" style={{ borderColor: COLORS.amber, backgroundColor: '#FFFBEB' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-sm text-amber-700">Prioridad 2: Refuerzo Preventivo</span>
            </div>
            <p className="text-xs text-gray-600">
              Las materias en ámbar necesitan monitoreo constante. Implementar sesiones de 
              refuerzo semanales antes de que escalen a crítico.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl border-l-4" style={{ borderColor: COLORS.green, backgroundColor: '#ECFDF5' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Award className="w-4 h-4 text-green-600" />
              <span className="font-bold text-sm text-green-700">Mantener: Casos de Excelencia</span>
            </div>
            <p className="text-xs text-gray-600">
              Los estudiantes en Excelencia son referentes. Crear programas de mentoría 
              donde apoyen a compañeros en Seguimiento o Alerta.
            </p>
          </motion.div>
        </div>
      </div>
    ),
  },
];

export default function WelcomeModal({ onClose }: WelcomeModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hasSeenModal, setHasSeenModal] = useState(true);

  useEffect(() => {
    // Verificar si el usuario ya vio el modal (usando localStorage)
    const seen = typeof window !== 'undefined' ? localStorage.getItem('cma_modal_seen') : null;
    if (!seen) {
      setHasSeenModal(false);
      // Pequeño delay para la animación de entrada
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cma_modal_seen', 'true');
    }
    onClose?.();
  };

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    handleClose();
  };

  const current = slides[currentSlide];
  const Icon = current.icon;
  const isLast = currentSlide === slides.length - 1;
  const isFirst = currentSlide === 0;

  if (hasSeenModal) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative"
          >
            {/* Header con gradiente */}
            <div 
              className="px-6 py-5 relative overflow-hidden"
              style={{ backgroundColor: COLORS.primary }}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Icon className="w-24 h-24 text-white" />
              </div>

              <div className="relative z-10 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-lg leading-tight">{current.title}</h2>
                    <p className="text-white/70 text-xs">{current.subtitle}</p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Indicadores de progreso */}
              <div className="flex items-center gap-1.5 mt-4">
                {slides.map((_, idx) => (
                  <motion.div
                    key={idx}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: idx <= currentSlide ? 'white' : 'rgba(255,255,255,0.3)',
                      width: idx === currentSlide ? '24px' : '8px',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Contenido */}
            <div className="px-6 py-5 max-h-[60vh] overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  {current.content}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer con navegación */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={handleSkip}
                className="text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors"
              >
                Omitir guía
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrev}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  className="flex items-center gap-1 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg"
                  style={{ backgroundColor: isLast ? COLORS.green : COLORS.primary }}
                >
                  {isLast ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Entendido
                    </>
                  ) : (
                    <>
                      Siguiente
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}