export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SkillGapReport {
  id?: string;
  userId: string;
  currentSkills: string[];
  targetRole: string;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  missingSkills: string[];
  weakSkills: string[];
  strongSkills: string[];
  roadmapId: string;
  createdAt: string;
}

export interface RoadmapStep {
  title: string;
  description: string;
  topics: string[];
  estimatedTime: string;
  priority: 'High' | 'Medium' | 'Low';
  resources: {
    type: 'YouTube' | 'Course' | 'Documentation';
    title: string;
    url: string;
  }[];
}

export interface Roadmap {
  id?: string;
  userId: string;
  steps: RoadmapStep[];
  completedSteps?: number[]; // Indices of completed steps
  createdAt: string;
}
