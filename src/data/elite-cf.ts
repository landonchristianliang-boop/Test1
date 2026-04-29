export interface EliteCF {
  name: string
  club: string
  nationality: string
  primaryStrength: string
  studyPoints: readonly string[]
  studyPrompt: string
}

export const ELITE_CFS: readonly EliteCF[] = [
  {
    name: 'Lewandowski',
    club: 'Barcelona',
    nationality: 'Poland',
    primaryStrength: 'Box movement & clinical finishing',
    studyPoints: [
      'Body angle always opens before ball arrives',
      'Near-post run at full pace then cut far-post',
      'First touch sets up dominant foot automatically',
      'Composure in 1v1 — takes an extra touch to manipulate GK',
    ],
    studyPrompt: "Study Lewandowski's body positioning and first-touch direction when receiving in the box.",
  },
  {
    name: 'Haaland',
    club: 'Man City',
    nationality: 'Norway',
    primaryStrength: 'Speed runs & power finishing',
    studyPoints: [
      'Third-man run initiated 2 seconds before the trigger',
      'Explosive acceleration over first 10m',
      'Power finish with laces, body over the ball',
      'Never stops running — constant threat even when not on ball',
    ],
    studyPrompt: "Study Haaland's run timing and explosive first step. When does he initiate vs when does he hold?",
  },
  {
    name: 'Kane',
    club: 'Bayern Munich',
    nationality: 'England',
    primaryStrength: 'Link-up play, set pieces & versatility',
    studyPoints: [
      'Drops deep to receive — creates numerical overload in midfield',
      'First-time pass accuracy under pressure is elite',
      'Set piece delivery: shapes run to arrive on the move',
      'Uses body as shield naturally, holds ball for teammates',
    ],
    studyPrompt: "Study Kane's hold-up play and how he links with midfielders before spinning in behind.",
  },
  {
    name: 'Brobbey',
    club: 'Ajax',
    nationality: 'Netherlands',
    primaryStrength: 'Physical dominance & box presence',
    studyPoints: [
      'Uses physical strength to hold position against any CB',
      'Presses high — high-energy duels in defensive phase',
      'Aerial dominance: times jump late to win the ball',
      'Short-range finishing: clinical from 6 yards',
    ],
    studyPrompt: "Study Brobbey's physical duels and how he uses his body to create separation from defenders.",
  },
  {
    name: 'Müller',
    club: 'Bayern Munich',
    nationality: 'Germany',
    primaryStrength: 'Spatial IQ, third-man runs & assists',
    studyPoints: [
      'Scans 360° before every receipt — highest scan rate in elite football',
      'Third-man run: arrives at exactly the right moment',
      'Ghosting into pockets between lines — invisible until dangerous',
      'Combination play: uses one-twos to break defensive lines',
    ],
    studyPrompt: "Study Müller's scanning habit and third-man run timing. Where is he looking and when does he move?",
  },
] as const
