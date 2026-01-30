// ============================================================
// COACH CONFIGURATION
// Defines which emails are registered as coaches on sign-up
// In production, you might fetch this from Firestore
// ============================================================

export interface CoachConfig {
    email: string;
    displayName: string;
    photoURL?: string;
  }
  
  export const COACHES: CoachConfig[] = [
    {
      email: 'gm.scalabrin@gmail.com',
      displayName: 'Gian Scala',
    },
    {
      email: 'marco.paoli@gmail.com',
      displayName: 'Marco Paoli',
    },
  ];
  
  export const COACH_EMAILS = COACHES.map((c) => c.email.toLowerCase());
  
  export function isCoachEmail(email: string): boolean {
    return COACH_EMAILS.includes(email.toLowerCase());
  }
  
  export function getCoachConfigByEmail(email: string): CoachConfig | undefined {
    return COACHES.find((c) => c.email.toLowerCase() === email.toLowerCase());
  }