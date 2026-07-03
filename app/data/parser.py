import pandas as pd
import numpy as np
import json
import os
from collections import defaultdict

FILE_INPUT = 'Libro2.xlsx'
FILE_OUTPUT = 'database.json'


def clean_numeric(val):
    """Fuerza la conversión a flotante de forma limpia eliminando textos basura."""
    if pd.isna(val):
        return None
    if isinstance(val, (int, float)):
        return float(val)
    val_str = str(val).strip().replace(',', '.')
    if val_str.lower() in ['no informa', 'nan', '', 'null', 'n/a', 'no esta incrito', 'no está incrito', 'no inscrito']:
        return None
    try:
        return float(val_str)
    except ValueError:
        return None


def main():
    if not os.path.exists(FILE_INPUT):
        print(f"❌ Error: El archivo {FILE_INPUT} no existe.")
        return

    # 1. Leer el archivo Excel completo
    df = pd.read_excel(FILE_INPUT, sheet_name=0)

    # Limpiar filas inválidas: NaN, filas de resumen, duplicados de header
    df = df.dropna(subset=['Colegio'])
    df = df[~df['Colegio'].astype(str).str.contains(
        'menciones de honor|total de todos los casos', case=False, na=False
    )]
    df = df.reset_index(drop=True)

    # Identificar dinámicamente todas las materias excluyendo las columnas estructurales
    structural_cols = ['Colegio', 'Promedio del estudiante', 'Promedio del grupo ', 'Grado', 'Puesto ocupado']
    subject_cols = [col for col in df.columns if col not in structural_cols]

    students_list = []
    school_subjects_data = defaultdict(lambda: defaultdict(list))

    # 2. Procesar y mapear de forma exhaustiva cada fila (Estudiante)
    for idx, row in df.iterrows():
        school = str(row['Colegio']).strip()
        name = f"Estudiante {idx + 1}"
        grade = str(row['Grado']).strip() if pd.notna(row['Grado']) else "No especificado"

        # Limpieza numérica de métricas generales
        student_avg = clean_numeric(row['Promedio del estudiante'])
        group_avg = clean_numeric(row['Promedio del grupo '])
        rank = clean_numeric(row['Puesto ocupado'])
        if rank is not None:
            rank = int(rank)

        # Extraer asignaturas con sus notas limpias
        subjects_perf = []
        for sub in subject_cols:
            grade_val = clean_numeric(row[sub])
            if grade_val is not None:
                subjects_perf.append({
                    "subject_name": sub,
                    "grade": grade_val
                })
                # Acumular para estadísticas por escuela
                school_subjects_data[school][sub].append(grade_val)

        # Recálculo de respaldo si el promedio viene vacío en el Excel
        if student_avg is None and len(subjects_perf) > 0:
            student_avg = round(sum([s['grade'] for s in subjects_perf]) / len(subjects_perf), 2)

        # Semáforo de estatus basado en el umbral de excelencia (4.5)
        if student_avg is None:
            status = "Sin Datos"
        elif student_avg >= 4.5:
            status = "Excelencia"
        elif student_avg >= 4.0:
            status = "Satisfactorio"
        elif student_avg >= 3.5:
            status = "Seguimiento"
        else:
            status = "Alerta Prioritaria"

        students_list.append({
            "student_id": int(idx + 1),
            "school": school,
            "name": name,
            "grade_level": grade,
            "academic_status": status,
            "metrics": {
                "student_average": student_avg,
                "group_average": group_avg,
                "rank": rank,
                "subjects_performance": subjects_perf
            }
        })

    # 3. GENERAR ANALÍTICAS AGREGADAS

    # 3.1 alerts_global — métricas globales por asignatura
    global_subjects = defaultdict(list)
    for s in students_list:
        for sub in s['metrics']['subjects_performance']:
            global_subjects[sub['subject_name']].append(sub['grade'])

    critical_subjects_global = []
    for sub_name, grades in global_subjects.items():
        sub_avg = sum(grades) / len(grades)
        failing_students = sum(1 for g in grades if g < 3.5)
        failing_pct = round((failing_students / len(grades)) * 100, 1) if len(grades) > 0 else 0.0

        critical_subjects_global.append({
            "subject": sub_name,
            "global_average": round(sub_avg, 2),
            "total_records": len(grades),
            "failing_students_percentage": failing_pct,
            "critical_level": "Alto" if failing_pct >= 20 else "Medio" if failing_pct >= 10 else "Bajo"
        })

    # Ordenar asignaturas por nivel de riesgo/foco de atención
    critical_subjects_global.sort(key=lambda x: x['failing_students_percentage'], reverse=True)

    # 3.2 alerts_by_school — alertas críticas por institución
    alerts_by_school = []
    for school_name, subjects_data in school_subjects_data.items():
        school_critical = []
        for sub_name, grades in subjects_data.items():
            if len(grades) > 0:
                sub_avg = sum(grades) / len(grades)
                failing_count = sum(1 for g in grades if g < 3.5)
                # Incluir si hay estudiantes en riesgo o el promedio de la sede es bajo
                if failing_count > 0 or sub_avg < 3.5:
                    school_critical.append({
                        "subject": sub_name,
                        "average": round(sub_avg, 2)
                    })
        # Ordenar por promedio (menor primero = más crítico)
        school_critical.sort(key=lambda x: x['average'])
        alerts_by_school.append({
            "school_name": school_name,
            "critical_subjects": school_critical
        })

    # 3.3 Consolidar métricas de escuelas (para metadata)
    schools_summary = {}
    for s in students_list:
        school_name = s['school']
        avg = s['metrics']['student_average']

        if school_name not in schools_summary:
            schools_summary[school_name] = {
                "total_students": 0,
                "valid_averages": [],
                "status_counts": {"Excelencia": 0, "Satisfactorio": 0, "Seguimiento": 0, "Alerta Prioritaria": 0, "Sin Datos": 0}
            }

        sch = schools_summary[school_name]
        sch["total_students"] += 1
        sch["status_counts"][s['academic_status']] += 1
        if avg is not None:
            sch["valid_averages"].append(avg)

    processed_schools = []
    for school_name, data in schools_summary.items():
        avg_list = data["valid_averages"]
        school_avg = round(sum(avg_list) / len(avg_list), 2) if len(avg_list) > 0 else None
        processed_schools.append({
            "school_name": school_name,
            "total_students_registered": data["total_students"],
            "school_average_calculated": school_avg,
            "status_distribution": data["status_counts"]
        })

    # Cálculo final global
    all_valid_avgs = [s['metrics']['student_average'] for s in students_list if s['metrics']['student_average'] is not None]
    global_foundation_avg = round(sum(all_valid_avgs) / len(all_valid_avgs), 2) if all_valid_avgs else None

    # 4. Ensamble de la súper-estructura JSON
    output_data = {
        "generated_at": "2026",
        "foundation_metadata": {
            "global_foundation_average": global_foundation_avg,
            "total_students_monitored": len(students_list),
            "total_schools_monitored": len(processed_schools)
        },
        "alerts_global": {
            "critical_subjects": critical_subjects_global
        },
        "alerts_by_school": alerts_by_school,
        "students": students_list
    }

    # Guardar en archivo local codificado de manera segura
    with open(FILE_OUTPUT, 'w', encoding='utf-8') as f:
        json.dump(output_data, f, indent=2, ensure_ascii=False)

    print(f"🎉 Extracción completa finalizada con éxito.")
    print(f"📂 Archivo generado: '{FILE_OUTPUT}'")
    print(f"📊 Colegios mapeados: {len(processed_schools)} | Estudiantes totales: {len(students_list)}")
    print(f"🚨 Asignaturas críticas globales: {len(critical_subjects_global)}")
    print(f"🏫 Escuelas con alertas: {len([s for s in alerts_by_school if len(s['critical_subjects']) > 0])}")


if __name__ == '__main__':
    main()