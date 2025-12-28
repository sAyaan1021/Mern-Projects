import apiClient from './apiClient';

// School Opportunities Response
export interface TopCollege {
  id: number;
  name: string;
  location: string;
  ranking: number;
  courses: string[];
  website: string;
  description: string;
  admission_process: string;
  eligibility: string;
  fees: string;
  established_year: number;
}

export interface Certificate {
  id: number;
  name: string;
  provider: string;
  duration: string;
  level: string;
  cost: string;
  description: string;
  website: string;
  skills_covered: string[];
  exam_format: string;
  validity: string;
}

export interface Challenge {
  id: number;
  name: string;
  organizer: string;
  type: string;
  start_date: string;
  end_date: string;
  location: string;
  prize: string;
  description: string;
  website: string;
  registration_deadline: string;
  eligibility: string;
  team_size: string;
}

export interface Course {
  id: number;
  name: string;
  provider: string;
  duration: string;
  level: string;
  cost: string;
  description: string;
  website: string;
  skills_covered: string[];
  format: string;
  certificate: boolean;
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  description: string;
  requirements: string[];
  skills_required: string[];
  experience_required: string;
  application_deadline: string;
  apply_link: string;
}

export interface Internship {
  id: number;
  title: string;
  company: string;
  location: string;
  duration: string;
  stipend: string;
  type: string;
  description: string;
  requirements: string[];
  skills_required: string[];
  application_deadline: string;
  apply_link: string;
}

export interface SchoolOpportunitiesResponse {
  top_colleges: TopCollege[];
  certificates: Certificate[];
  challenges: Challenge[];
}

export interface CollegeOpportunitiesResponse {
  jobs: Job[];
  internships: Internship[];
  challenges: Challenge[];
  certificates: Certificate[];
  courses: Course[];
}

export const opportunitiesService = {
  // Get opportunities for school
  getSchoolOpportunities: async (): Promise<SchoolOpportunitiesResponse> => {
    const response = await apiClient.get<SchoolOpportunitiesResponse>('/opportunities', {
      params: { type: 'school' },
    });
    return response.data;
  },

  // Get opportunities for college
  getCollegeOpportunities: async (): Promise<CollegeOpportunitiesResponse> => {
    const response = await apiClient.get<CollegeOpportunitiesResponse>('/opportunities', {
      params: { type: 'college' },
    });
    return response.data;
  },
};

