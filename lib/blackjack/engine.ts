import { v4 as uuidv4 } from 'uuid'
import type { Card, Suit, Rank, BlackjackHand, BlackjackState } from '@/types'

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const NUM_DECKS = 6
const PENETRATION = 2 / 3

export function buildShoe(): Card[] {
  const deck: Card[] = []
  for (let d = 0; d < NUM_DECKS; d++)
    for (const suit of SUITS)
      for (const rank of RANKS)
        deck.push({ suit, rank })
  return shuffle(deck)
}

export function shuffle(deck: Card[]): Card[] {
  const arr = [...deck]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function shouldReshuffle(state: BlackjackState): boolean {
  return state.discardPile >= Math.floor(NUM_DECKS * 52 * PENETRATION)
}

function dealCard(state: BlackjackState, faceDown = false): { card: Card; state: BlackjackState } {
  const newShoe = [...state.shoe]
  const card = { ...newShoe.pop()!, faceDown }
  return { card, state: { ...state, shoe: newShoe, discardPile: state.discardPile + 1 } }
}

export function cardValue(rank: Rank): number[] {
  if (rank === 'A') return [1, 11]
  if (['J', 'Q', 'K'].includes(rank)) return [10]
  return [parseInt(rank)]
}

export function handValue(cards: Card[]): number {
  let total = 0, aces = 0
  for (const card of cards) {
    if (card.faceDown) continue
    if (card.rank === 'A') { aces++; total += 11 }
    else if (['J', 'Q', 'K'].includes(card.rank)) total += 10
    else total += parseInt(card.rank)
  }
  while (total > 21 && aces > 0) { total -= 10; aces-- }
  return total
}

export function isSoft(cards: Card[]): boolean {
  let total = 0, aces = 0
  for (const card of cards) {
    if (card.faceDown) continue
    if (card.rank === 'A') { aces++; total += 11 }
    else if (['J','Q','K'].includes(card.rank)) total += 10
    else total += parseInt(card.rank)
  }
  while (total > 21 && aces > 0) { total -= 10; aces-- }
  return aces > 0 && total <= 21
}

export function isBust(cards: Card[]): boolean { return handValue(cards) > 21 }

export function isBlackjack(cards: Card[]): boolean {
  if (cards.length !== 2) return false
  const vals = cards.map(c => cardValue(c.rank)[0])
  return (vals[0] === 1 && vals[1] === 10) || (vals[0] === 10 && vals[1] === 1)
}

export function canSplit(hand: BlackjackHand): boolean {
  return hand.cards.length === 2 &&
    cardValue(hand.cards[0].rank)[0] === cardValue(hand.cards[1].rank)[0]
}

export function canDouble(hand: BlackjackHand): boolean { return hand.cards.length === 2 }

export function createNewState(): BlackjackState {
  return {
    shoeId: uuidv4(),
    shoe: buildShoe(),
    discardPile: 0,
    cutCard: Math.floor(NUM_DECKS * 52 * PENETRATION),
    dealerHand: [],
    playerHands: [],
    activeHandIndex: 0,
    phase: 'betting',
  }
}

export function startRound(state: BlackjackState, bet: number): BlackjackState {
  if (shouldReshuffle(state)) state = { ...state, shoe: buildShoe(), discardPile: 0 }
  let s = { ...state }
  let p1: Card, p2: Card, d1: Card, d2: Card
  ;({ card: p1, state: s } = dealCard(s))
  ;({ card: d1, state: s } = dealCard(s))
  ;({ card: p2, state: s } = dealCard(s))
  ;({ card: d2, state: s } = dealCard(s, true))
  const playerHand: BlackjackHand = { id: uuidv4(), cards: [p1, p2], bet }
  return {
    ...s,
    dealerHand: [d1, d2],
    playerHands: [playerHand],
    activeHandIndex: 0,
    phase: isBlackjack([p1, p2]) ? 'dealer-turn' : 'player-turn',
    message: isBlackjack([p1, p2]) ? 'Blackjack!' : undefined,
  }
}

export function playerHit(state: BlackjackState): BlackjackState {
  let s = { ...state }
  const handIdx = s.activeHandIndex
  let hand = { ...s.playerHands[handIdx], cards: [...s.playerHands[handIdx].cards] }
  let newCard: Card
  ;({ card: newCard, state: s } = dealCard(s))
  hand.cards = [...hand.cards, newCard]
  if (isBust(hand.cards)) hand.bust = true
  const hands = s.playerHands.map((h, i) => i === handIdx ? hand : h)
  if (hand.bust) return advanceHand({ ...s, playerHands: hands })
  return { ...s, playerHands: hands }
}

export function playerStand(state: BlackjackState): BlackjackState {
  const handIdx = state.activeHandIndex
  const hands = state.playerHands.map((h, i) => i === handIdx ? { ...h, stood: true } : h)
  return advanceHand({ ...state, playerHands: hands })
}

export function playerDouble(state: BlackjackState): BlackjackState {
  let s = { ...state }
  const handIdx = s.activeHandIndex
  let hand = { ...s.playerHands[handIdx], cards: [...s.playerHands[handIdx].cards] }
  hand.bet *= 2
  hand.doubled = true
  let newCard: Card
  ;({ card: newCard, state: s } = dealCard(s))
  hand.cards = [...hand.cards, newCard]
  if (isBust(hand.cards)) hand.bust = true
  hand.stood = true
  const hands = s.playerHands.map((h, i) => i === handIdx ? hand : h)
  return advanceHand({ ...s, playerHands: hands })
}

export function playerSplit(state: BlackjackState): BlackjackState {
  let s = { ...state }
  const handIdx = s.activeHandIndex
  const hand = s.playerHands[handIdx]
  const card1 = hand.cards[0], card2 = hand.cards[1]
  let c1: Card, c2: Card
  ;({ card: c1, state: s } = dealCard(s))
  ;({ card: c2, state: s } = dealCard(s))
  const hand1: BlackjackHand = { id: uuidv4(), cards: [card1, c1], bet: hand.bet }
  const hand2: BlackjackHand = { id: uuidv4(), cards: [card2, c2], bet: hand.bet }
  const newHands = [...s.playerHands.slice(0, handIdx), hand1, hand2, ...s.playerHands.slice(handIdx + 1)]
  return { ...s, playerHands: newHands, activeHandIndex: handIdx }
}

export function playerSurrender(state: BlackjackState): BlackjackState {
  const handIdx = state.activeHandIndex
  const hands = state.playerHands.map((h, i) =>
    i === handIdx ? { ...h, surrendered: true, stood: true } : h
  )
  return advanceHand({ ...state, playerHands: hands })
}

function advanceHand(state: BlackjackState): BlackjackState {
  const nextIdx = state.playerHands.findIndex(
    (h, i) => i > state.activeHandIndex && !h.stood && !h.bust && !h.surrendered
  )
  if (nextIdx !== -1) return { ...state, activeHandIndex: nextIdx }
  return runDealer(state)
}

export function runDealer(state: BlackjackState): BlackjackState {
  let s = { ...state }
  s.dealerHand = s.dealerHand.map(c => ({ ...c, faceDown: false }))
  const allPlayersDone = s.playerHands.every(h => h.bust || h.surrendered)
  if (!allPlayersDone) {
    while (handValue(s.dealerHand) < 17 || (handValue(s.dealerHand) === 17 && isSoft(s.dealerHand))) {
      let newCard: Card
      ;({ card: newCard, state: s } = dealCard(s))
      s.dealerHand = [...s.dealerHand, newCard]
    }
  }
  return settleRound({ ...s, phase: 'settling' })
}

export function settleRound(state: BlackjackState): BlackjackState {
  const dealerVal = handValue(state.dealerHand)
  const dealerBJ  = isBlackjack(state.dealerHand)
  const hands = state.playerHands.map(hand => {
    const playerVal = handValue(hand.cards)
    const playerBJ  = isBlackjack(hand.cards)
    let outcome = 'loss', multiplier = -1
    if (hand.surrendered)               { outcome = 'surrender'; multiplier = -0.5 }
    else if (hand.bust)                 { outcome = 'bust';      multiplier = -1   }
    else if (playerBJ && !dealerBJ)     { outcome = 'blackjack'; multiplier = 1.5  }
    else if (playerBJ && dealerBJ)      { outcome = 'push';      multiplier = 0    }
    else if (dealerBJ)                  { outcome = 'loss';      multiplier = -1   }
    else if (isBust(state.dealerHand))  { outcome = 'win';       multiplier = 1    }
    else if (playerVal > dealerVal)     { outcome = 'win';       multiplier = 1    }
    else if (playerVal === dealerVal)   { outcome = 'push';      multiplier = 0    }
    else                                { outcome = 'loss';      multiplier = -1   }
    return { ...hand, outcome, multiplier }
  })
  return { ...state, playerHands: hands as BlackjackHand[], phase: 'done' }
}

export function calculateTotals(state: BlackjackState): { totalBet: number; totalPayout: number } {
  let totalBet = 0, totalPayout = 0
  for (const hand of state.playerHands) {
    const h = hand as BlackjackHand & { outcome?: string; multiplier?: number }
    totalBet += hand.bet
    const net = (h.multiplier ?? -1) * hand.bet
    totalPayout += hand.bet + net
  }
  return { totalBet, totalPayout }
}