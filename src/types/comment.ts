// Firestore: /assignments/{assignmentId}/comments/{commentId}

export type UserRole = 'coach' | 'athlete';

export interface Comment {
  id: string;
  assignmentId: string;
  exerciseLogId?: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  createdAt: number;
  editedAt?: number;
}