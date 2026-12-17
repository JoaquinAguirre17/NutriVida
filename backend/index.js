import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cookieParser from 'cookie-parser'
import crypto from 'crypto'
import ExcelJS from 'exceljs'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'

const app = express()
const port = Number(process.env.PORT) || 5000
const host = '0.0.0.0'
const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true'

const allowedOrigins = (
  `${process.env.FRONTEND_URL || ''},https://nutrivida-c5q7.onrender.com`
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean)

app.use((request, response, next) => {
  const origin = request.headers.origin
  if (origin) response.header('Vary', 'Origin')
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
    if (origin) response.header('Access-Control-Allow-Origin', origin)
  }
  response.header('Access-Control-Allow-Credentials', 'true')
  response.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  if (request.method === 'OPTIONS') return response.sendStatus(204)
  next()
})

app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

// Los esquemas validan la forma de los datos antes de guardarlos en MongoDB.
const measurementSchema = new mongoose.Schema({
  recordedAt: { type: Date, default: Date.now },
  weightKg: { type: Number, min: 0 },
  heightCm: { type: Number, min: 0 },
  bmi: { type: Number, min: 0 },
  waistCm: { type: Number, min: 0 },
  hipCm: { type: Number, min: 0 },
  neckCm: { type: Number, min: 0 },
  armCm: { type: Number, min: 0 },
  thighCm: { type: Number, min: 0 },
  calfCm: { type: Number, min: 0 },
  bodyFatPercent: { type: Number, min: 0, max: 100 },
  visceralFatLevel: { type: Number, min: 0 },
  muscleMassKg: { type: Number, min: 0 },
  boneMassKg: { type: Number, min: 0 },
  bodyWaterPercent: { type: Number, min: 0, max: 100 },
  skinfolds: {
    tricepsMm: Number,
    bicepsMm: Number,
    subscapularMm: Number,
    suprailiacMm: Number,
    abdominalMm: Number,
    thighMm: Number,
    calfMm: Number,
  },
}, { _id: false })

const patientSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  lastName: { type: String, required: true, trim: true, maxlength: 80 },
  dni: { type: String, trim: true },
  birthDate: Date,
  sex: { type: String, enum: ['Femenino', 'Masculino', 'Otro', 'Prefiere no decirlo', ''] },
  phone: { type: String, trim: true, maxlength: 40 },
  email: { type: String, trim: true, lowercase: true, maxlength: 150 },
  address: { type: String, trim: true, maxlength: 250 },
  occupation: { type: String, trim: true, maxlength: 120 },
  firstVisitDate: Date,
  mainGoal: { type: String, trim: true, maxlength: 200 },
  consultationReason: { type: String, trim: true, maxlength: 1000 },
  medicalHistory: { type: String, trim: true, maxlength: 3000 },
  conditions: { type: String, trim: true, maxlength: 2000 },
  medication: { type: String, trim: true, maxlength: 2000 },
  allergies: { type: String, trim: true, maxlength: 1500 },
  familyHistory: { type: String, trim: true, maxlength: 2000 },
  surgeries: { type: String, trim: true, maxlength: 1500 },
  eatingHabits: { type: String, trim: true, maxlength: 2000 },
  activityLevel: { type: String, trim: true, maxlength: 100 },
  sleepQuality: { type: String, trim: true, maxlength: 100 },
  stressLevel: { type: String, trim: true, maxlength: 100 },
  measurements: { type: [measurementSchema], default: [] },
}, { timestamps: true })

patientSchema.index(
  { nutritionist: 1, dni: 1 },
  {
    name: 'nutritionist_dni_unique',
    unique: true,
    partialFilterExpression: { dni: { $type: 'string' } },
  },
)

patientSchema.pre('validate', function calculateBmi() {
  for (const measurement of this.measurements) {
    if (measurement.weightKg && measurement.heightCm) {
      // La altura se ingresa en centímetros y se convierte a metros para el cálculo.
      const heightMeters = measurement.heightCm / 100
      measurement.bmi = Number((measurement.weightKg / (heightMeters * heightMeters)).toFixed(1))
    }
  }
})

const appointmentSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  date: { type: Date, required: true },
  type: { type: String, trim: true, maxlength: 100, default: 'Consulta inicial' },
  notes: { type: String, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['Pendiente', 'Confirmado', 'Cancelado', 'Realizado'], default: 'Pendiente' },
}, { timestamps: true })

const consultationSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, trim: true, maxlength: 4000 },
  challenges: { type: String, trim: true, maxlength: 2000 },
  planAdherencePercent: { type: Number, min: 0, max: 100 },
  changes: { type: String, trim: true, maxlength: 2000 },
  nextGoals: { type: String, trim: true, maxlength: 2000 },
  nextAppointment: Date,
}, { timestamps: true })

const foodSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 120 },
  quantity: { type: Number, min: 0 },
  unit: { type: String, trim: true, maxlength: 30, default: 'g' },
  householdMeasure: { type: String, trim: true, maxlength: 100 },
  calories: { type: Number, min: 0 },
  proteinGrams: { type: Number, min: 0 },
  carbohydrateGrams: { type: Number, min: 0 },
  fatGrams: { type: Number, min: 0 },
}, { _id: false })

const mealSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 100 },
  time: String,
  foods: { type: [foodSchema], default: [] },
  alternatives: { type: String, trim: true, maxlength: 1000 },
}, { _id: false })

const planSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  name: { type: String, required: true, trim: true, maxlength: 150 },
  startDate: Date,
  endDate: Date,
  dailyCalories: { type: Number, min: 0 },
  proteinGrams: { type: Number, min: 0 },
  carbohydrateGrams: { type: Number, min: 0 },
  fatGrams: { type: Number, min: 0 },
  fiberGrams: { type: Number, min: 0 },
  waterLiters: { type: Number, min: 0 },
  meals: { type: [mealSchema], default: [] },
  notes: { type: String, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['Activo', 'Borrador', 'Finalizado'], default: 'Borrador' },
}, { timestamps: true })

const onlineSubmissionSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  token: { type: String, required: true, unique: true },
  kind: { type: String, enum: ['intake', 'consent'], required: true },
  status: { type: String, enum: ['Pendiente', 'Completado'], default: 'Pendiente' },
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  consentAccepted: { type: Boolean, default: false },
  consentTextVersion: { type: String, trim: true, maxlength: 100 },
  meetingLink: { type: String, trim: true, maxlength: 2000 },
  expiresAt: { type: Date, required: true },
  submittedAt: Date,
}, { timestamps: true })

const Patient = mongoose.model('Patient', patientSchema)
const Appointment = mongoose.model('Appointment', appointmentSchema)
const Consultation = mongoose.model('Consultation', consultationSchema)
const MealPlan = mongoose.model('MealPlan', planSchema)
const OnlineSubmission = mongoose.model('OnlineSubmission', onlineSubmissionSchema)
const paymentSchema = new mongoose.Schema({
  nutritionist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
  amountArs: { type: Number, required: true, min: 0 },
  plan: { type: String, enum: ['Lanzamiento', 'Profesional', 'Premium'], required: true },
  status: { type: String, enum: ['Pagado', 'Pendiente', 'Vencido'], default: 'Pagado' },
  paidAt: { type: Date, required: true },
  registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  method: { type: String, trim: true, maxlength: 80, default: 'Pago manual' },
  note: { type: String, trim: true, maxlength: 500 },
}, { timestamps: true })
paymentSchema.index({ nutritionist: 1, period: 1 }, { unique: true })
const Payment = mongoose.model('Payment', paymentSchema)
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['nutritionist', 'admin'], default: 'nutritionist' },
  accountStatus: { type: String, enum: ['active', 'paused', 'trial', 'expired'], default: 'trial' },
  plan: { type: String, enum: ['Lanzamiento', 'Profesional', 'Premium'], default: 'Lanzamiento' },
  subscriptionEndsAt: Date,
  lastPaymentAt: Date,
}, { timestamps: true })
const User = mongoose.model('User', userSchema)

const authCookieName = 'nutrivida_session'
const sessionDurationMs = 8 * 60 * 60 * 1000
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'strict',
  path: '/api',
  maxAge: sessionDurationMs,
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role || 'nutritionist',
    accountStatus: user.accountStatus || (user.role === 'admin' ? 'active' : 'trial'),
    plan: user.plan || 'Lanzamiento',
    subscriptionEndsAt: user.subscriptionEndsAt || null,
  }
}

function setSessionCookie(response, user) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '8h' })
  response.cookie(authCookieName, token, cookieOptions)
  return token
}

async function requireAuth(request, response, next) {
  const authorization = request.headers.authorization
  const bearerToken = typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : ''
  const token = bearerToken || request.cookies[authCookieName]
  if (!token) return response.status(401).json({ message: 'Iniciá sesión para continuar.' })

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    response.clearCookie(authCookieName, cookieOptions)
    return response.status(401).json({ message: 'La sesión venció. Iniciá sesión nuevamente.' })
  }

  if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
    return response.status(401).json({ message: 'La sesión no es válida. Iniciá sesión nuevamente.' })
  }

  try {
    const user = await User.findById(payload.sub).select('_id fullName email role accountStatus plan subscriptionEndsAt')
    if (!user) return response.status(401).json({ message: 'La sesión no es válida. Iniciá sesión nuevamente.' })
    if (accountIsSuspended(user)) {
      response.clearCookie(authCookieName, cookieOptions)
      return response.status(403).json({ message: 'Tu cuenta está pausada o vencida. Ponete al día con la suscripción para continuar.' })
    }
    request.user = user
    next()
  } catch (error) {
    next(error)
  }
}

function requireAdmin(request, response, next) {
  if (request.user.role !== 'admin') {
    return response.status(403).json({ message: 'No tenés permisos de administrador.' })
  }
  next()
}

function accountIsSuspended(user) {
  if (user.role === 'admin') return false
  if (user.accountStatus === 'paused' || user.accountStatus === 'expired') return true
  if (user.accountStatus === 'trial' || user.accountStatus === 'active') {
    if (!user.subscriptionEndsAt) return false
    const graceEnd = new Date(user.subscriptionEndsAt)
    graceEnd.setDate(graceEnd.getDate() + 7)
    return graceEnd.getTime() < Date.now()
  }
  return false
}

// Solo se aceptan campos explícitos para evitar guardar propiedades no previstas.
const selectFields = (source, fields) => Object.fromEntries(
  fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]]),
)

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
})
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
})

app.post('/api/auth/register', registerLimiter, async (request, response, next) => {
  try {
    const fullName = typeof request.body.fullName === 'string' ? request.body.fullName.trim() : ''
    const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
    const password = request.body.password

    if (!fullName || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return response.status(400).json({ message: 'Ingresá tu nombre y un correo electrónico válido.' })
    }
    if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      return response.status(400).json({ message: 'La contraseña debe tener entre 12 y 72 bytes.' })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const trialEndsAt = new Date()
    trialEndsAt.setDate(trialEndsAt.getDate() + 15)
    const user = await User.create({
      fullName,
      email,
      passwordHash,
      role: 'nutritionist',
      accountStatus: 'trial',
      plan: 'Lanzamiento',
      subscriptionEndsAt: trialEndsAt,
    })
    const token = setSessionCookie(response, user)
    response.status(201).json({ user: publicUser(user), token })
  } catch (error) {
    next(error)
  }
})

app.post('/api/auth/login', loginLimiter, async (request, response, next) => {
  try {
    const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
    const password = request.body.password
    if (!email || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
      return response.status(400).json({ message: 'Ingresá tu correo y contraseña.' })
    }

    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return response.status(401).json({ message: 'Correo o contraseña incorrectos.' })
    }
    if (accountIsSuspended(user)) {
      return response.status(403).json({ message: 'Tu cuenta está pausada o vencida. Ponete al día con la suscripción para continuar.' })
    }

    const token = setSessionCookie(response, user)
    response.json({ user: publicUser(user), token })
  } catch (error) {
    next(error)
  }
})

app.post('/api/auth/logout', (_request, response) => {
  response.clearCookie(authCookieName, cookieOptions)
  response.json({ message: 'Sesión cerrada.' })
})

app.get('/api/auth/me', requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) })
})

app.patch('/api/auth/profile', requireAuth, async (request, response, next) => {
  try {
    const fullName = typeof request.body.fullName === 'string' ? request.body.fullName.trim() : ''
    const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
    if (!fullName || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return response.status(400).json({ message: 'Ingresá un nombre y un correo electrónico válidos.' })
    }
    const user = await User.findByIdAndUpdate(
      request.user._id,
      { fullName, email },
      { new: true, runValidators: true },
    )
    response.json({ user: publicUser(user) })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/auth/password', requireAuth, async (request, response, next) => {
  try {
    const currentPassword = request.body.currentPassword
    const newPassword = request.body.newPassword
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return response.status(400).json({ message: 'Completá la contraseña actual y la nueva contraseña.' })
    }
    if (newPassword.length < 12 || Buffer.byteLength(newPassword, 'utf8') > 72) {
      return response.status(400).json({ message: 'La contraseña nueva debe tener entre 12 y 72 bytes.' })
    }
    const user = await User.findById(request.user._id).select('+passwordHash')
    if (!user || !await bcrypt.compare(currentPassword, user.passwordHash)) {
      return response.status(401).json({ message: 'La contraseña actual no es correcta.' })
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12)
    await user.save()
    response.json({ message: 'Contraseña actualizada correctamente.' })
  } catch (error) {
    next(error)
  }
})

app.get('/api/auth/payments', requireAuth, async (request, response, next) => {
  try {
    const payments = await Payment.find({ nutritionist: request.user._id })
      .sort({ period: -1 })
      .lean()
    response.json(payments)
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/nutritionists', requireAuth, requireAdmin, async (_request, response, next) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 }).lean()
    response.json(await Promise.all(users.map(async (user) => {
      const [patientCount, lastPatient] = await Promise.all([
        Patient.countDocuments({ nutritionist: user._id }),
        Patient.findOne({ nutritionist: user._id }).sort({ updatedAt: -1 }).select('updatedAt').lean(),
      ])
      return {
        ...publicUser(user),
        createdAt: user.createdAt,
        patientCount,
        lastActivityAt: lastPatient?.updatedAt || user.updatedAt,
      }
    })))
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/stats', requireAuth, requireAdmin, async (_request, response, next) => {
  try {
    const nutritionists = await User.find({ role: { $ne: 'admin' } }).lean()
    const activeCount = nutritionists.filter((user) => !accountIsSuspended(user)).length
    const pausedCount = nutritionists.filter((user) => accountIsSuspended(user)).length
    response.json({
      nutritionists: nutritionists.length,
      active: activeCount,
      paused: pausedCount,
      patients: await Patient.countDocuments(),
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/nutritionists', requireAuth, requireAdmin, async (request, response, next) => {
  try {
    const fullName = typeof request.body.fullName === 'string' ? request.body.fullName.trim() : ''
    const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
    const password = typeof request.body.password === 'string' ? request.body.password : ''
    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return response.status(400).json({ message: 'Ingresá nombre y correo válidos.' })
    }
    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      return response.status(400).json({ message: 'La contraseña debe tener entre 12 y 72 caracteres.' })
    }
    const subscriptionEndsAt = request.body.subscriptionEndsAt
      ? new Date(request.body.subscriptionEndsAt)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    const user = await User.create({
      fullName,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'nutritionist',
      accountStatus: request.body.accountStatus === 'paused' ? 'paused' : 'active',
      plan: ['Lanzamiento', 'Profesional', 'Premium'].includes(request.body.plan) ? request.body.plan : 'Lanzamiento',
      subscriptionEndsAt,
    })
    response.status(201).json({ user: publicUser(user) })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/admin/nutritionists/:id', requireAuth, requireAdmin, async (request, response, next) => {
  try {
    const updates = {}
    if (['active', 'paused', 'trial', 'expired'].includes(request.body.accountStatus)) {
      updates.accountStatus = request.body.accountStatus
    }
    if (['Lanzamiento', 'Profesional', 'Premium'].includes(request.body.plan)) {
      updates.plan = request.body.plan
    }
    if (request.body.subscriptionEndsAt) {
      const date = new Date(request.body.subscriptionEndsAt)
      if (Number.isNaN(date.getTime())) return response.status(400).json({ message: 'La fecha de vencimiento no es válida.' })
      updates.subscriptionEndsAt = date
    }
    const user = await User.findOneAndUpdate(
      { _id: request.params.id, role: { $ne: 'admin' } },
      { $set: updates },
      { new: true, runValidators: true },
    )
    if (!user) return response.status(404).json({ message: 'No se encontró la cuenta.' })
    if (request.body.registerPayment === true) {
      const now = new Date()
      const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      const prices = { Lanzamiento: 25000, Profesional: 35000, Premium: 55000 }
      const amountArs = prices[user.plan] || 25000
      await Payment.findOneAndUpdate(
        { nutritionist: user._id, period },
        {
          $set: {
            nutritionist: user._id,
            period,
            amountArs,
            plan: user.plan,
            status: 'Pagado',
            paidAt: now,
            registeredBy: request.user._id,
            method: 'Pago manual',
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      const nextEnd = user.subscriptionEndsAt && user.subscriptionEndsAt > now
        ? new Date(user.subscriptionEndsAt)
        : new Date(now)
      nextEnd.setMonth(nextEnd.getMonth() + 1)
      user.subscriptionEndsAt = nextEnd
      user.lastPaymentAt = now
      user.accountStatus = 'active'
      await user.save()
    }
    response.json({ user: publicUser(user) })
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/nutritionists/:id/payments', requireAuth, requireAdmin, async (request, response, next) => {
  try {
    const exists = await User.exists({ _id: request.params.id, role: { $ne: 'admin' } })
    if (!exists) return response.status(404).json({ message: 'No se encontró la cuenta.' })
    const payments = await Payment.find({ nutritionist: request.params.id })
      .sort({ period: -1 })
      .lean()
    response.json(payments)
  } catch (error) {
    next(error)
  }
})

app.get('/api/public/online/:token', async (request, response, next) => {
  try {
    const submission = await OnlineSubmission.findOne({
      token: request.params.token,
      expiresAt: { $gt: new Date() },
    }).populate('patient', 'firstName lastName').populate('nutritionist', 'fullName')
    if (!submission) return response.status(404).json({ message: 'El enlace no existe o venció.' })
    response.json({
      kind: submission.kind,
      status: submission.status,
      patientName: submission.patient ? `${submission.patient.firstName} ${submission.patient.lastName}` : 'Paciente',
      nutritionistName: submission.nutritionist?.fullName || 'Nutricionista',
      consentTextVersion: submission.consentTextVersion,
      meetingLink: submission.kind === 'consent' && submission.consentAccepted ? submission.meetingLink || '' : '',
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/public/online/:token', async (request, response, next) => {
  try {
    const submission = await OnlineSubmission.findOne({
      token: request.params.token,
      expiresAt: { $gt: new Date() },
    })
    if (!submission) return response.status(404).json({ message: 'El enlace no existe o venció.' })
    if (submission.status === 'Completado') return response.status(409).json({ message: 'Este formulario ya fue completado.' })
    if (submission.kind === 'consent' && request.body.accepted !== true) {
      return response.status(400).json({ message: 'Debés aceptar el consentimiento para continuar.' })
    }
    submission.answers = submission.kind === 'consent' ? { accepted: true } : request.body.answers || {}
    submission.consentAccepted = submission.kind === 'consent'
    submission.status = 'Completado'
    submission.submittedAt = new Date()
    await submission.save()
    response.json({
      message: 'Formulario enviado correctamente.',
      meetingLink: submission.kind === 'consent' ? submission.meetingLink || '' : '',
    })
  } catch (error) {
    next(error)
  }
})

app.use('/api', requireAuth)

// Pacientes y mediciones: las mediciones forman parte de la ficha del paciente.
app.get('/api/patients/:id/measurements/export.xlsx', async (request, response, next) => {
  try {
    const patient = await Patient.findOne({ _id: request.params.id, nutritionist: request.user._id }).lean()
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'NutriVida'
    workbook.created = new Date()
    const sheet = workbook.addWorksheet('Antropometría', {
      views: [{ state: 'frozen', ySplit: 4 }],
    })

    sheet.mergeCells('A1:I1')
    sheet.getCell('A1').value = 'Reporte antropométrico'
    sheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FFFFFFFF' } }
    sheet.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF367153' } }
    sheet.getCell('A1').alignment = { horizontal: 'left', vertical: 'middle' }
    sheet.getRow(1).height = 32

    sheet.mergeCells('A2:I2')
    sheet.getCell('A2').value = `Paciente: ${patient.firstName || ''} ${patient.lastName || ''}`.trim()
    sheet.getCell('A2').font = { size: 12, bold: true, color: { argb: 'FF46594C' } }
    sheet.mergeCells('A3:I3')
    sheet.getCell('A3').value = `Exportado el ${new Date().toLocaleDateString('es-AR')} · Valores registrados`
    sheet.getCell('A3').font = { italic: true, color: { argb: 'FF7A857D' }, size: 10 }

    const headers = ['Fecha', 'Peso (kg)', 'Altura (cm)', 'IMC', 'Cintura (cm)', 'Cadera (cm)', 'Grasa (%)', 'Grasa visceral', 'Músculo (kg)']
    sheet.getRow(5).values = headers
    sheet.getRow(5).font = { bold: true, color: { argb: 'FFFFFFFF' } }
    sheet.getRow(5).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    sheet.getRow(5).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF527C65' } }
    sheet.getRow(5).height = 28

    ;[...(patient.measurements || [])].sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt)).forEach((measurement) => {
      sheet.addRow([
        measurement.recordedAt ? new Date(measurement.recordedAt) : null,
        measurement.weightKg ?? null,
        measurement.heightCm ?? null,
        measurement.bmi ?? null,
        measurement.waistCm ?? null,
        measurement.hipCm ?? null,
        measurement.bodyFatPercent ?? null,
        measurement.visceralFatLevel ?? null,
        measurement.muscleMassKg ?? null,
      ])
    })

    sheet.getColumn(1).numFmt = 'dd/mm/yyyy'
    sheet.columns.forEach((column, index) => {
      const headerLength = headers[index]?.length || 10
      column.width = Math.max(headerLength + 4, index === 0 ? 14 : 13)
    })
    sheet.autoFilter = 'A5:I5'
    for (let rowNumber = 6; rowNumber <= sheet.rowCount; rowNumber += 1) {
      sheet.getRow(rowNumber).height = 22
      sheet.getRow(rowNumber).alignment = { vertical: 'middle' }
      if (rowNumber % 2 === 0) {
        for (let columnNumber = 1; columnNumber <= headers.length; columnNumber += 1) {
          sheet.getCell(rowNumber, columnNumber).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F8F5' } }
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer()
    const safeLastName = (patient.lastName || 'paciente').replace(/[^\w-]+/g, '-')
    response.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    response.setHeader('Content-Disposition', `attachment; filename="antropometria-${safeLastName}.xlsx"`)
    response.send(Buffer.from(buffer))
  } catch (error) {
    next(error)
  }
})

app.get('/api/patients', async (request, response, next) => {
  try {
    response.json(await Patient.find({ nutritionist: request.user._id }).sort({ createdAt: -1 }).lean())
  } catch (error) {
    next(error)
  }
})

app.post('/api/patients', async (request, response, next) => {
  try {
    const patient = await Patient.create({
      nutritionist: request.user._id,
      ...selectFields(request.body, [
        'firstName', 'lastName', 'dni', 'birthDate', 'sex', 'phone', 'email', 'address',
        'occupation', 'firstVisitDate', 'mainGoal', 'consultationReason', 'medicalHistory',
        'conditions', 'medication', 'allergies', 'familyHistory', 'surgeries', 'eatingHabits',
        'activityLevel', 'sleepQuality', 'stressLevel',
      ]),
    })
    response.status(201).json(patient)
  } catch (error) {
    next(error)
  }
})

app.get('/api/patients/:id', async (request, response, next) => {
  try {
    const patient = await Patient.findOne({ _id: request.params.id, nutritionist: request.user._id }).lean()
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })
    response.json(patient)
  } catch (error) {
    next(error)
  }
})

app.get('/api/patients/:id/online-submissions', async (request, response, next) => {
  try {
    const patient = await Patient.exists({ _id: request.params.id, nutritionist: request.user._id })
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })
    const submissions = await OnlineSubmission.find({
      patient: request.params.id,
      nutritionist: request.user._id,
    }).sort({ createdAt: -1 }).lean()
    response.json(submissions.map((submission) => ({
      _id: submission._id,
      kind: submission.kind,
      status: submission.status,
      token: submission.token,
      expiresAt: submission.expiresAt,
      submittedAt: submission.submittedAt,
      consentTextVersion: submission.consentTextVersion,
      answers: submission.answers || {},
      consentAccepted: submission.consentAccepted === true,
      meetingLink: submission.meetingLink || '',
    })))
  } catch (error) {
    next(error)
  }
})

app.post('/api/patients/:id/online-submissions', async (request, response, next) => {
  try {
    const patient = await Patient.findOne({ _id: request.params.id, nutritionist: request.user._id })
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })
    if (!['intake', 'consent'].includes(request.body.kind)) {
      return response.status(400).json({ message: 'Indicá un tipo de formulario válido.' })
    }
    const meetingLink = typeof request.body.meetingLink === 'string' ? request.body.meetingLink.trim() : ''
    if (request.body.kind === 'consent') {
      if (!meetingLink) return response.status(400).json({ message: 'Agregá el enlace de Zoom o Google Meet.' })
      let meetingUrl
      try {
        meetingUrl = new URL(meetingLink)
      } catch {
        return response.status(400).json({ message: 'El enlace de la videollamada no es válido.' })
      }
      if (!['http:', 'https:'].includes(meetingUrl.protocol)) {
        return response.status(400).json({ message: 'El enlace de la videollamada no es válido.' })
      }
    }
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)
    const submission = await OnlineSubmission.create({
      nutritionist: request.user._id,
      patient: patient._id,
      token: crypto.randomBytes(24).toString('hex'),
      kind: request.body.kind,
      consentTextVersion: request.body.kind === 'consent' ? '2026-12-v1' : undefined,
      meetingLink: request.body.kind === 'consent' ? meetingLink : undefined,
      expiresAt,
    })
    response.status(201).json({
      _id: submission._id,
      kind: submission.kind,
      status: submission.status,
      expiresAt: submission.expiresAt,
      token: submission.token,
    })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/patients/:id', async (request, response, next) => {
  try {
    const details = selectFields(request.body, [
      'firstName', 'lastName', 'dni', 'birthDate', 'sex', 'phone', 'email', 'address',
      'occupation', 'firstVisitDate', 'mainGoal', 'consultationReason', 'medicalHistory',
      'conditions', 'medication', 'allergies', 'familyHistory', 'surgeries', 'eatingHabits',
      'activityLevel', 'sleepQuality', 'stressLevel',
    ])
    if (details.dni === '') details.dni = null
    if (details.birthDate === '') details.birthDate = null
    if (details.firstVisitDate === '') details.firstVisitDate = null

    const patient = await Patient.findOneAndUpdate(
      { _id: request.params.id, nutritionist: request.user._id },
      { $set: details },
      { new: true, runValidators: true },
    )
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })
    response.json(patient)
  } catch (error) {
    next(error)
  }
})

app.post('/api/patients/:id/measurements', async (request, response, next) => {
  try {
    const patient = await Patient.findOne({ _id: request.params.id, nutritionist: request.user._id })
    if (!patient) return response.status(404).json({ message: 'No se encontró el paciente.' })
    patient.measurements.push(request.body)
    await patient.save()
    response.status(201).json(patient.measurements.at(-1))
  } catch (error) {
    next(error)
  }
})

app.get('/api/appointments', async (request, response, next) => {
  try {
    const appointments = await Appointment.find({ nutritionist: request.user._id }).populate('patient', 'firstName lastName').sort({ date: 1 }).lean()
    response.json(appointments.map((appointment) => ({
      ...appointment,
      patientName: appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : 'Paciente eliminado',
    })))
  } catch (error) {
    next(error)
  }
})

// Turnos, consultas y planes se guardan en colecciones separadas relacionadas al paciente.
app.post('/api/appointments', async (request, response, next) => {
  try {
    const { patientId } = request.body
    const patient = await Patient.findOne({ _id: patientId, nutritionist: request.user._id })
    if (!patient) return response.status(400).json({ message: 'Seleccioná un paciente válido.' })
    const details = selectFields(request.body, ['date', 'type', 'notes'])
    const appointment = await Appointment.create({ ...details, patient: patientId, nutritionist: request.user._id })
    response.status(201).json({ ...appointment.toObject(), patientName: `${patient.firstName} ${patient.lastName}` })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/appointments/:id', async (request, response, next) => {
  try {
    if (typeof request.body.status !== 'string') {
      return response.status(400).json({ message: 'Indicá un estado válido para el turno.' })
    }
    const appointment = await Appointment.findOneAndUpdate(
      { _id: request.params.id, nutritionist: request.user._id },
      { status: request.body.status },
      { new: true, runValidators: true },
    ).populate('patient', 'firstName lastName').lean()
    if (!appointment) return response.status(404).json({ message: 'No se encontró el turno.' })
    response.json({
      ...appointment,
      patientName: appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : 'Paciente eliminado',
    })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/appointments/:id', async (request, response, next) => {
  try {
    const appointment = await Appointment.findOneAndDelete({ _id: request.params.id, nutritionist: request.user._id })
    if (!appointment) return response.status(404).json({ message: 'No se encontró el turno.' })
    response.json({ message: 'Turno eliminado correctamente.' })
  } catch (error) {
    next(error)
  }
})

app.get('/api/consultations', async (request, response, next) => {
  try {
    response.json(await Consultation.find({ nutritionist: request.user._id }).populate('patient', 'firstName lastName').sort({ date: -1 }).lean())
  } catch (error) {
    next(error)
  }
})

app.post('/api/consultations', async (request, response, next) => {
  try {
    const details = selectFields(request.body, [
      'patient', 'date', 'notes', 'challenges', 'planAdherencePercent', 'changes', 'nextGoals', 'nextAppointment',
    ])
    if (!await Patient.exists({ _id: details.patient, nutritionist: request.user._id })) {
      return response.status(400).json({ message: 'Seleccioná un paciente válido.' })
    }
    const consultation = await Consultation.create({ ...details, nutritionist: request.user._id })
    response.status(201).json(consultation)
  } catch (error) {
    next(error)
  }
})

app.patch('/api/consultations/:id', async (request, response, next) => {
  try {
    const details = selectFields(request.body, [
      'patient', 'date', 'notes', 'challenges', 'planAdherencePercent', 'changes', 'nextGoals', 'nextAppointment',
    ])
    if (details.patient && !await Patient.exists({ _id: details.patient, nutritionist: request.user._id })) {
      return response.status(400).json({ message: 'Seleccioná un paciente válido.' })
    }
    const consultation = await Consultation.findOneAndUpdate(
      { _id: request.params.id, nutritionist: request.user._id },
      { $set: details },
      { new: true, runValidators: true },
    )
    if (!consultation) return response.status(404).json({ message: 'No se encontró la consulta.' })
    response.json(consultation)
  } catch (error) {
    next(error)
  }
})

app.get('/api/plans', async (request, response, next) => {
  try {
    response.json(await MealPlan.find({ nutritionist: request.user._id }).populate('patient', 'firstName lastName').sort({ createdAt: -1 }).lean())
  } catch (error) {
    next(error)
  }
})

app.post('/api/plans', async (request, response, next) => {
  try {
    const details = selectFields(request.body, [
      'patient', 'name', 'startDate', 'endDate', 'dailyCalories', 'proteinGrams',
      'carbohydrateGrams', 'fatGrams', 'fiberGrams', 'waterLiters', 'meals', 'notes', 'status',
    ])
    if (!await Patient.exists({ _id: details.patient, nutritionist: request.user._id })) {
      return response.status(400).json({ message: 'Seleccioná un paciente válido.' })
    }
    const plan = await MealPlan.create({ ...details, nutritionist: request.user._id })
    response.status(201).json(plan)
  } catch (error) {
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({ message: 'Revisá los datos ingresados.', details: Object.values(error.errors).map(({ message }) => message) })
  }
  if (error?.code === 11000 && error.keyPattern?.email) {
    return response.status(409).json({ message: 'Ya existe una cuenta con ese correo electrónico.' })
  }
  if (error?.code === 11000 && error.keyPattern?.dni) {
    return response.status(409).json({ message: 'Ya existe un paciente con ese DNI en tu cuenta.' })
  }
  if (error instanceof mongoose.Error.CastError) return response.status(400).json({ message: 'El identificador ingresado no es válido.' })
  if (error instanceof SyntaxError && 'body' in error) return response.status(400).json({ message: 'El cuerpo de la solicitud no es un JSON válido.' })
  console.error(error)
  response.status(500).json({ message: 'Ocurrió un error interno. Intentá nuevamente.' })
})

// La API no comienza a escuchar hasta confirmar que MongoDB está conectado.
try {
  if (typeof process.env.JWT_SECRET !== 'string' || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    throw new Error('JWT_SECRET debe configurarse con al menos 32 bytes.')
  }
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nutrivida', { autoIndex: false })
  await Promise.all([Patient.createCollection(), User.createCollection(), Payment.createCollection(), OnlineSubmission.createCollection()])
  const patientIndexes = await Patient.collection.indexes()
  if (patientIndexes.some((index) => index.name === 'dni_1')) await Patient.collection.dropIndex('dni_1')
  await Promise.all([
    User.collection.createIndex({ email: 1 }, { unique: true, name: 'user_email_unique' }),
    Patient.collection.createIndex(
      { nutritionist: 1, dni: 1 },
      {
        name: 'nutritionist_dni_unique',
        unique: true,
        partialFilterExpression: { dni: { $type: 'string' } },
      },
    ),
    Payment.collection.createIndex(
      { nutritionist: 1, period: 1 },
      { name: 'nutritionist_payment_period_unique', unique: true },
    ),
  ])
  app.listen(port, host, () => console.log(`API lista en http://${host}:${port} · MongoDB conectado`))
} catch (error) {
  console.error('No se pudo iniciar la API:', error.message)
  process.exitCode = 1
}
