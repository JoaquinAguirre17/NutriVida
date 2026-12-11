import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const firstNames = [
  'Camila', 'Martina', 'Sofía', 'Valentina', 'Lucía', 'Emma', 'Mía', 'Catalina',
  'Juan', 'Mateo', 'Lucas', 'Tomás', 'Benjamín', 'Felipe', 'Agustín', 'Santiago',
]
const lastNames = [
  'Fernández', 'Gómez', 'Rodríguez', 'López', 'Martínez', 'García', 'Pérez',
  'Romero', 'Torres', 'Sosa', 'Ruiz', 'Álvarez', 'Benítez', 'Silva', 'Ramírez',
]
const goals = ['Mejorar hábitos', 'Control de peso', 'Rendimiento deportivo', 'Salud digestiva', 'Otro']
const sexes = ['Femenino', 'Masculino', 'Otro']
const occupations = ['Administrativa', 'Estudiante', 'Profesora', 'Desarrolladora', 'Comerciante', 'Abogada']

async function main() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nutrivida')
  const db = mongoose.connection.db
  const now = new Date()
  const email = 'demo@nutrivida.local'
  const adminEmail = 'admin@nutrivida.local'

  const adminPasswordHash = await bcrypt.hash('AdminDemo2026!', 12)
  const existingAdmin = await db.collection('users').findOne({ email: adminEmail })
  if (existingAdmin) {
    await db.collection('users').updateOne(
      { _id: existingAdmin._id },
      { $set: { fullName: 'Administrador NutriVida', passwordHash: adminPasswordHash, role: 'admin' } },
    )
  } else {
    await db.collection('users').insertOne({
      fullName: 'Administrador NutriVida',
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: 'admin',
      accountStatus: 'active',
      createdAt: now,
      updatedAt: now,
    })
  }

  const passwordHash = await bcrypt.hash('NutriDemo2026!', 12)
  let user = await db.collection('users').findOne({ email })
  if (user) {
    const subscriptionEndsAt = new Date(now)
    subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + 1)
    await db.collection('users').updateOne(
      { _id: user._id },
      { $set: {
        fullName: 'Nutricionista Demo',
        passwordHash,
        role: 'nutritionist',
        accountStatus: 'active',
        plan: 'Lanzamiento',
        subscriptionEndsAt,
      } },
    )
  } else {
    const subscriptionEndsAt = new Date(now)
    subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + 1)
    const result = await db.collection('users').insertOne({
      fullName: 'Nutricionista Demo',
      email,
      passwordHash,
      role: 'nutritionist',
      accountStatus: 'active',
      plan: 'Lanzamiento',
      subscriptionEndsAt,
      createdAt: now,
      updatedAt: now,
    })
    user = { _id: result.insertedId }
  }

  const nutritionist = user._id
  await Promise.all([
    db.collection('patients').deleteMany({ nutritionist }),
    db.collection('appointments').deleteMany({ nutritionist }),
    db.collection('consultations').deleteMany({ nutritionist }),
    db.collection('mealplans').deleteMany({ nutritionist }),
  ])

  const patients = Array.from({ length: 60 }, (_, index) => {
    const firstName = firstNames[index % firstNames.length]
    const lastName = `${lastNames[index % lastNames.length]} ${index % 3 === 0 ? 'Díaz' : ''}`.trim()
    const dni = String(31000000 + index * 137)
    const sex = sexes[index % sexes.length]
    const birthYear = 1968 + (index * 3) % 38
    const heightCm = 158 + (index * 4) % 31
    const weightKg = 58 + (index * 7) % 47
    const createdAt = new Date(now)
    createdAt.setDate(createdAt.getDate() - 30 - (index * 3) % 360)

    const measurements = []
    for (let month = 5; month >= 0; month -= 1) {
      measurements.push({
        recordedAt: new Date(now.getFullYear(), now.getMonth() - month, 8 + (index % 18)),
        weightKg: Number((weightKg - month * (0.15 + (index % 5) * 0.05)).toFixed(1)),
        heightCm,
        bmi: Number(((weightKg - month * 0.25) / ((heightCm / 100) ** 2)).toFixed(1)),
        waistCm: 72 + (index % 20) - month,
        hipCm: 92 + (index % 18) - month,
        bodyFatPercent: 20 + (index % 16) - month * 0.4,
      })
    }

    return {
      nutritionist,
      firstName,
      lastName,
      dni,
      birthDate: new Date(`${birthYear}-0${(index % 9) + 1}-15`),
      sex,
      phone: `+54 9 11 ${4000 + index}-${7000 + index}`,
      email: `${firstName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}.${lastName.split(' ')[0].toLowerCase()}${index + 1}@ejemplo.com`,
      address: `Calle Ejemplo ${100 + index}, Buenos Aires`,
      occupation: occupations[index % occupations.length],
      firstVisitDate: createdAt,
      mainGoal: goals[index % goals.length],
      consultationReason: index % 4 === 0 ? 'Control de peso y mejora de hábitos' : 'Consulta nutricional de seguimiento',
      medicalHistory: index % 5 === 0 ? 'Antecedentes familiares de hipertensión.' : 'Sin antecedentes relevantes informados.',
      conditions: index % 7 === 0 ? 'Intolerancia leve a lácteos.' : '',
      medication: index % 6 === 0 ? 'Suplementación con vitamina D.' : 'Sin medicación actual.',
      allergies: index % 9 === 0 ? 'Alergia a frutos secos.' : 'Sin alergias informadas.',
      familyHistory: index % 8 === 0 ? 'Antecedentes familiares de diabetes.' : 'Sin antecedentes familiares relevantes.',
      surgeries: index % 11 === 0 ? 'Apendicectomía.' : '',
      eatingHabits: 'Consume tres comidas principales y un refrigerio.',
      activityLevel: ['Sedentario', 'Liviano', 'Moderado', 'Intenso'][index % 4],
      sleepQuality: ['Regular', 'Buena', 'Muy buena'][index % 3],
      stressLevel: ['Bajo', 'Moderado', 'Alto'][index % 3],
      measurements,
      createdAt,
      updatedAt: now,
    }
  })

  const patientResult = await db.collection('patients').insertMany(patients)
  const patientIds = Object.values(patientResult.insertedIds)

  const appointments = patientIds.map((patientId, index) => {
    const date = new Date(now)
    date.setDate(date.getDate() + (index % 21) - 7)
    date.setHours(9 + (index % 8), index % 2 ? 30 : 0, 0, 0)
    const statuses = ['Pendiente', 'Confirmado', 'Realizado', 'Cancelado']
    return {
      nutritionist,
      patient: patientId,
      date,
      type: index % 4 === 0 ? 'Consulta inicial' : 'Control nutricional',
      notes: 'Turno generado para demostración.',
      status: statuses[index % statuses.length],
      createdAt: now,
      updatedAt: now,
    }
  })
  await db.collection('appointments').insertMany(appointments)

  const consultations = patientIds.slice(0, 40).map((patientId, index) => ({
    nutritionist,
    patient: patientId,
    date: new Date(now.getFullYear(), now.getMonth(), 1 + (index % 24)),
    notes: 'Seguimiento general de hábitos, alimentación y evolución.',
    challenges: index % 3 === 0 ? 'Organización de comidas entre semana.' : 'Mantener la regularidad.',
    planAdherencePercent: 55 + (index * 7) % 46,
    changes: 'Se ajustaron porciones y frecuencia de colaciones.',
    nextGoals: 'Mantener consistencia durante las próximas semanas.',
    createdAt: now,
    updatedAt: now,
  }))
  await db.collection('consultations').insertMany(consultations)

  const plans = patientIds.slice(0, 45).map((patientId, index) => ({
    nutritionist,
    patient: patientId,
    name: `Plan alimentario ${index + 1}`,
    startDate: new Date(now.getFullYear(), now.getMonth(), 1),
    endDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    dailyCalories: 1800 + (index % 8) * 100,
    proteinGrams: 90 + (index % 5) * 10,
    carbohydrateGrams: 220 + (index % 6) * 15,
    fatGrams: 55 + (index % 4) * 5,
    fiberGrams: 25 + (index % 5) * 3,
    waterLiters: 2,
    meals: [
      { name: 'Desayuno', time: '08:00', foods: [{ name: 'Avena con fruta', quantity: 250, unit: 'g' }] },
      { name: 'Almuerzo', time: '13:00', foods: [{ name: 'Comida completa', quantity: 350, unit: 'g' }] },
      { name: 'Cena', time: '20:30', foods: [{ name: 'Cena balanceada', quantity: 300, unit: 'g' }] },
    ],
    notes: 'Plan de demostración. Ajustar según preferencias y evolución.',
    status: index % 5 === 0 ? 'Borrador' : 'Activo',
    createdAt: now,
    updatedAt: now,
  }))
  await db.collection('mealplans').insertMany(plans)

  await db.collection('payments').deleteMany({ nutritionist })
  const demoPayments = [3, 2, 1].map((monthsAgo) => {
    const paidAt = new Date(now)
    paidAt.setMonth(paidAt.getMonth() - monthsAgo)
    paidAt.setDate(5)
    const period = `${paidAt.getFullYear()}-${String(paidAt.getMonth() + 1).padStart(2, '0')}`
    return {
      nutritionist,
      period,
      amountArs: 25000,
      plan: 'Lanzamiento',
      status: 'Pagado',
      paidAt,
      registeredBy: nutritionist,
      method: 'Pago manual',
      createdAt: paidAt,
      updatedAt: paidAt,
    }
  })
  await db.collection('payments').insertMany(demoPayments)

  console.log('Cuenta demo creada:')
  console.log(`Correo: ${email}`)
  console.log('Contraseña: NutriDemo2026!')
  console.log(`Administrador: ${adminEmail}`)
  console.log('Contraseña administrador: AdminDemo2026!')
  console.log('Pacientes: 60')
  console.log('Turnos: 60')
  console.log('Consultas: 40')
  console.log('Planes: 45')
  await mongoose.disconnect()
}

main().catch((error) => {
  console.error('No se pudo crear la cuenta demo:', error.message)
  mongoose.disconnect()
  process.exitCode = 1
})
