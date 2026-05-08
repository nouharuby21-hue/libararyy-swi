export interface Analysis {
  id?: string;
  analystName: string;
  storyTitle: string;
  event: string;
  analysisText: string;
  createdAt: any;
  likes: number;
  likedBy: string[]; // Array of user IDs
  views: number;
  imageUrl?: string;
  deviceId?: string; // Track creator for easy deletion
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: 'admin' | 'user';
}
