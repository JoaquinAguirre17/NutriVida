import { useContext } from 'react'
import { PracticeContext } from './practiceContext.js'

export function usePractice() {
  const context = useContext(PracticeContext)
  if (!context) throw new Error('usePractice debe usarse dentro de PracticeProvider.')
  return context
}
