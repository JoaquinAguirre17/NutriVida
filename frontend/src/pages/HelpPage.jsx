import { CalendarDays, ClipboardList, HelpCircle, ShieldCheck, Users } from 'lucide-react'

const topics = [
  {
    icon: Users,
    title: 'Pacientes',
    text: 'Creá fichas desde “Nuevo paciente” y completá datos personales, objetivos y antecedentes.',
  },
  {
    icon: ClipboardList,
    title: 'Historia y seguimiento',
    text: 'Entrá al perfil de un paciente para revisar historia clínica, mediciones, progreso y planes.',
  },
  {
    icon: CalendarDays,
    title: 'Agenda',
    text: 'Seleccioná un día en el calendario para agendar, confirmar, realizar o cancelar turnos.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacidad',
    text: 'Las fichas y registros quedan asociados a tu cuenta. Evitá cargar datos reales sin las medidas de privacidad necesarias.',
  },
]

function HelpPage() {
  return (
    <section className="panel support-page">
      <div className="panel-heading">
        <div><h3>Centro de ayuda</h3><p>Guías rápidas para administrar tu consultorio.</p></div>
        <span className="help-page-icon"><HelpCircle size={22} /></span>
      </div>
      <div className="help-topic-grid">
        {topics.map(({ icon: Icon, title, text }) => (
          <article className="help-topic" key={title}>
            <span className="help-topic-icon"><Icon size={18} /></span>
            <div><h4>{title}</h4><p>{text}</p></div>
          </article>
        ))}
      </div>
      <article className="help-faq">
        <h4>Preguntas frecuentes</h4>
        <details>
          <summary>¿Cómo edito una ficha incompleta?</summary>
          <p>Desde Pacientes, usá el lápiz de la fila o el botón “Editar ficha” dentro del perfil del paciente.</p>
        </details>
        <details>
          <summary>¿Cómo cambio mi contraseña?</summary>
          <p>Ingresá a Configuración y completá la sección “Cambiar contraseña”.</p>
        </details>
        <details>
          <summary>¿Puedo borrar o cancelar un turno?</summary>
          <p>Sí. Desde Agenda podés cambiar su estado o eliminarlo con el ícono de papelera.</p>
        </details>
      </article>
    </section>
  )
}

export default HelpPage
