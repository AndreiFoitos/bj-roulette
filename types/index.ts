export interface Profile {
  id: string
  username: string
  avatar_url?: string
  role: 'user' | 'admin'
  balance: number
  total_wagered: number
  total_won: number
  games_played: number
  created_at: string
  updated_at: string
}

export interface LeaderboardEntry {
  id: string
  username: string
  avatar_url?: string
  balance: number
  total_won: number
  total_wagered: number
  games_played: number
  win_rate: number
  balance_rank: number
  winnings_rank: number
}

export type GameType = 'blackjack' | 'roulette'
export type SessionStatus = 'active' | 'completed' | 'abandoned'

export interface GameSession {
  id: string
  user_id: string
  game_type: GameType
  status: SessionStatus
  initial_balance: number
  final_balance?: number
  net_result?: number
  state?: unknown
  created_at: string
  updated_at: string
}

export interface GameRound {
  id: string
  session_id: string
  user_id: string
  game_type: GameType
  bet_amount: number
  payout: number
  net_result: number
  outcome: string
  details?: unknown
  created_at: string
}

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

export interface Card {
  suit: Suit
  rank: Rank
  faceDown?: boolean
}

export interface BlackjackHand {
  id: string
  cards: Card[]
  bet: number
  doubled?: boolean
  surrendered?: boolean
  stood?: boolean
  bust?: boolean
  blackjack?: boolean
}

export type BlackjackPhase =
  | 'betting'
  | 'dealing'
  | 'player-turn'
  | 'dealer-turn'
  | 'settling'
  | 'done'

export interface BlackjackState {
  shoeId: string
  shoe: Card[]
  discardPile: number
  cutCard: number
  dealerHand: Card[]
  playerHands: BlackjackHand[]
  activeHandIndex: number
  phase: BlackjackPhase
  insuranceBet?: number
  message?: string
}

export type RouletteVariant = 'european' | 'american'

export type BetType =
  | 'straight' | 'split' | 'street' | 'corner' | 'six-line'
  | 'column' | 'dozen' | 'red' | 'black' | 'odd' | 'even' | 'low' | 'high'

export interface RouletteBet {
  id: string
  type: BetType
  amount: number
  numbers: number[]
  label: string
}

export type RoulettePhase = 'betting' | 'spinning' | 'result' | 'done'

export interface RouletteState {
  variant: RouletteVariant
  phase: RoulettePhase
  bets: RouletteBet[]
  lastResult?: number
  history: number[]
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
}

export interface SettleResult {
  new_balance: number
  net_result: number
  payout: number
}