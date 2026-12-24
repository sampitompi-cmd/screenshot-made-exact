// The single seam between the Battles interface and whatever runs battles.
// The pages only talk to `battlesService`. To go live, write a class that
// implements BattlesService with real server calls and export it here instead
// of DemoBattlesService. The demo must never be used for real items or money:
// it rolls drops in the browser, which a real platform must do on the server.
import { DEMO_BALANCE } from "@/lib/upgrader/demo-data";

import { DEMO_BATTLES, DEMO_CASES, DEMO_USER, demoBot, demoEntry, rollDemoBattle } from "./demo-data";
import { MAX_ROUNDS, battleOutcome, isInBattle, isJoinable } from "./engine";
import type { Battle, BattleCase, BattleMode, BattlePlayer, PlayerCount } from "./types";

export interface BattlesState {
  balance: number;
  battles: Battle[];
}

export interface CreateBattleInput {
  /** One case id per round, in opening order. */
  caseIds: string[];
  maxPlayers: PlayerCount;
  mode: BattleMode;
}

export type BattleActionResult = { ok: true; battleId: number } | { ok: false; reason: string };

export interface BattlesService {
  readonly isDemo: boolean;
  readonly user: BattlePlayer;
  getCases(): BattleCase[];
  hasBattle(id: number): boolean;
  subscribe(listener: () => void): () => void;
  getState(): BattlesState;
  /** State before any action in this session; used for the first server render. */
  getInitialState(): BattlesState;
  createBattle(input: CreateBattleInput): BattleActionResult;
  joinBattle(id: number): BattleActionResult;
  /** Fills the free seats of a battle you are in with bots, which starts it. */
  fillWithBots(id: number): BattleActionResult;
  /** Shows the next round of a running battle to everyone. */
  revealNextRound(id: number): void;
}

class DemoBattlesService implements BattlesService {
  readonly isDemo = true;
  readonly user = DEMO_USER;
  private readonly initial: BattlesState = { balance: DEMO_BALANCE, battles: DEMO_BATTLES };
  private state: BattlesState = this.initial;
  private readonly listeners = new Set<() => void>();
  private nextId = Math.max(...DEMO_BATTLES.map((b) => b.id)) + 1;

  getCases = () => DEMO_CASES;
  hasBattle = (id: number) => this.state.battles.some((b) => b.id === id);
  getState = () => this.state;
  getInitialState = () => this.initial;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private commit(next: BattlesState) {
    this.state = next;
    this.listeners.forEach((l) => l());
  }

  private replace(battle: Battle, balance = this.state.balance) {
    this.commit({
      balance,
      battles: this.state.battles.map((b) => (b.id === battle.id ? battle : b)),
    });
  }

  /** Once every seat is taken the battle starts and its drops are rolled. */
  private startIfFull(battle: Battle): Battle {
    if (battle.players.length < battle.maxPlayers) return battle;
    return {
      ...battle,
      status: "live",
      revealedRounds: 0,
      results: rollDemoBattle(battle.caseIds, battle.maxPlayers, battle.id ^ Date.now()),
    };
  }

  createBattle = (input: CreateBattleInput): BattleActionResult => {
    if (input.caseIds.length === 0) return { ok: false, reason: "Add at least one case." };
    if (input.caseIds.length > MAX_ROUNDS)
      return { ok: false, reason: `A battle can have up to ${MAX_ROUNDS} rounds.` };
    const entry = demoEntry(input.caseIds);
    if (entry > this.state.balance) return { ok: false, reason: "Not enough BC for this battle." };
    const battle: Battle = {
      id: this.nextId++,
      mode: input.mode,
      status: "waiting",
      maxPlayers: input.maxPlayers,
      players: [this.user],
      caseIds: input.caseIds,
      entry,
      revealedRounds: 0,
      results: [],
    };
    this.commit({ balance: this.state.balance - entry, battles: [battle, ...this.state.battles] });
    return { ok: true, battleId: battle.id };
  };

  joinBattle = (id: number): BattleActionResult => {
    const battle = this.state.battles.find((b) => b.id === id);
    if (!battle) return { ok: false, reason: "Battle not found." };
    if (!isJoinable(battle, this.user.id)) return { ok: false, reason: "This battle cannot be joined." };
    if (battle.entry > this.state.balance) return { ok: false, reason: "Not enough BC to join." };
    const joined = this.startIfFull({ ...battle, players: [...battle.players, this.user] });
    this.replace(joined, this.state.balance - battle.entry);
    return { ok: true, battleId: id };
  };

  fillWithBots = (id: number): BattleActionResult => {
    const battle = this.state.battles.find((b) => b.id === id);
    if (!battle) return { ok: false, reason: "Battle not found." };
    if (battle.status !== "waiting" || !isInBattle(battle, this.user.id))
      return { ok: false, reason: "Only a waiting battle you are in can call bots." };
    const bots = Array.from({ length: battle.maxPlayers - battle.players.length }, (_, i) => demoBot(i));
    this.replace(this.startIfFull({ ...battle, players: [...battle.players, ...bots] }));
    return { ok: true, battleId: id };
  };

  revealNextRound = (id: number) => {
    const battle = this.state.battles.find((b) => b.id === id);
    if (!battle || battle.status !== "live") return;
    const revealedRounds = Math.min(battle.caseIds.length, battle.revealedRounds + 1);
    const finished = revealedRounds >= battle.caseIds.length;
    const next: Battle = { ...battle, revealedRounds, status: finished ? "finished" : "live" };
    let balance = this.state.balance;
    if (finished) {
      const outcome = battleOutcome(next);
      const youWon = outcome.winners.some((i) => next.players[i]?.id === this.user.id);
      if (youWon) balance += outcome.payout;
    }
    this.replace(next, balance);
  };
}

export const battlesService: BattlesService = new DemoBattlesService();
