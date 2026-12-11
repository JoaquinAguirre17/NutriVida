import { CalendarDays, ClipboardList, Users } from 'lucide-react'

export const navigationGroups = [
  { label: 'CONSULTORIO', items: [
    { path: '/patients', label: 'Pacientes', icon: Users },
    { path: '/appointments', label: 'Agenda', icon: CalendarDays },
    { path: '/consultations', label: 'Consultas', icon: ClipboardList },
  ] },
]

export const pageDetails = {
  '/patients': ['Pacientes', 'Gestioná las fichas y el seguimiento de tus pacientes.'],
  '/appointments': ['Agenda', 'Organizá tus turnos y próximas consultas.'],
  '/consultations': ['Consultas', 'Historial de consultas y evolución clínica.'],
  '/help': ['Centro de ayuda', 'Encontrá respuestas y guías para usar tu consultorio.'],
  '/settings': ['Configuración', 'Administrá tu perfil y la seguridad de tu cuenta.'],
  '/admin': ['Administración', 'Gestioná nutricionistas, planes y suscripciones.'],
}
