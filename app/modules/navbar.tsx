'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import database from '../data/database.json';
import { 
  GraduationCap, 
  BarChart3, 
  Users, 
  AlertTriangle, 
  Layers 
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  // Extracción de metadatos del JSON para los contadores rápidos
  const { total_students_monitored, total_schools_monitored } = database.foundation_metadata;

  // Enlaces de navegación principales
  const navLinks = [
    { href: '/', label: 'Informe General', icon: BarChart3 },
  ];

  return (
    <div className="w-full bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo e Identidad de la Fundación CMA */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <Link href="/" className="font-bold text-gray-900 text-lg tracking-tight block">
                Fundación CMA
              </Link>
              <span className="text-xs text-gray-500 font-medium block -mt-1">
                Monitoreo Académico v1.0
              </span>
            </div>
          </div>

          {/* Menú de Navegación Dinámico */}
          <nav className="hidden md:flex space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Panel de KPIS Rápidos / Alertas en Tiempo Real */}
          <div className="flex items-center gap-4 border-l border-gray-200 pl-4">
            
            {/* KPI Estudiantes */}
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Beneficiarios</span>
              <span className="text-sm font-bold text-gray-800">{total_students_monitored} Monitoreados</span>
            </div>

            {/* KPI Colegios */}
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Colegios</span>
              <span className="text-sm font-bold text-gray-800">{total_schools_monitored} sedes</span>
            </div>

            {/* Burbuja Inmediata de Alertas Críticas Globales */}
            <div 

              title="Materias con dificultades críticas identificadas a nivel global"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}