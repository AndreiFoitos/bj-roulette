import { v4 as uuidv4 } from 'uuid'
import type { RouletteBet, BetType, RouletteState, RouletteVariant } from '@/types'

export const EUROPEAN_WHEEL: number[] = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
]

export const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])

export const BET_PAYOUTS: Record<BetType, number> = {
  straight: 35, split: 17, street: 11, corner: 8, 'six-line': 5,
  column: 2, dozen: 2, red: 1, black: 1, odd: 1, even: 1, low: 1, high: 1,
}

export const MIN_BET = 10
export const MAX_BET = 10_000

export function numbersForColumn(col: 1 | 2 | 3): number[] {
  const nums: number[] = []
  for (let n = col; n <= 36; n += 3) nums.push(n)
  return nums
}

export function numbersForDozen(dozen: 1 | 2 | 3): number[] {
  const start = (dozen - 1) * 12 + 1
  return Array.from({ length: 12 }, (_, i) => start + i)
}

export function createStraightBet(number: number, amount: number): RouletteBet {
  return { id: uuidv4(), type: 'straight', amount, numbers: [number], label: String(number) }
}

export function createColumnBet(col: 1 | 2 | 3, amount: number): RouletteBet {
  return { id: uuidv4(), type: 'column', amount, numbers: numbersForColumn(col), label: `Col ${col}` }
}

export function createDozenBet(dozen: 1 | 2 | 3, amount: number): RouletteBet {
  const labels = ['1st 12', '2nd 12', '3rd 12']
  return { id: uuidv4(), type: 'dozen', amount, numbers: numbersForDozen(dozen), label: labels[dozen - 1] }
}

export function createOutsideBet(
  type: 'red' | 'black' | 'odd' | 'even' | 'low' | 'high',
  amount: number
): RouletteBet {
  let numbers: number[] = []
  const labels: Record<string, string> = {
    red: 'Red', black: 'Black', odd: 'Odd', even: 'Even', low: '1-18', high: '19-36',
  }
  switch (type) {
    case 'red':   numbers = Array.from(RED_NUMBERS); break
    case 'black': numbers = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => !RED_NUMBERS.has(n)); break
    case 'odd':   numbers = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => n % 2 !== 0); break
    case 'even':  numbers = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => n % 2 === 0); break
    case 'low':   numbers = Array.from({ length: 18 }, (_, i) => i + 1); break
    case 'high':  numbers = Array.from({ length: 18 }, (_, i) => i + 19); break
  }
  return { id: uuidv4(), type, amount, numbers, label: labels[type] }
}

export function spin(variant: RouletteVariant): number {
  const wheel = EUROPEAN_WHEEL
  return wheel[Math.floor(Math.random() * wheel.length)]
}

export interface RouletteSettlement {
  result: number
  totalBet: number
  totalPayout: number
  betResults: { bet: RouletteBet; won: boolean; payout: number }[]
}

export function settleBets(bets: RouletteBet[], result: number): RouletteSettlement {
  let totalBet = 0, totalPayout = 0
  const betResults = bets.map(bet => {
    totalBet += bet.amount
    const won = bet.numbers.includes(result)
    const payout = won ? bet.amount * (BET_PAYOUTS[bet.type] + 1) : 0
    totalPayout += payout
    return { bet, won, payout }
  })
  return { result, totalBet, totalPayout, betResults }
}

export function createRouletteState(variant: RouletteVariant = 'european'): RouletteState {
  return { variant, phase: 'betting', bets: [], history: [] }
}

export function formatNumber(n: number): string { return String(n) }

export function numberColor(n: number): 'green' | 'red' | 'black' {
  if (n === 0) return 'green'
  return RED_NUMBERS.has(n) ? 'red' : 'black'
}