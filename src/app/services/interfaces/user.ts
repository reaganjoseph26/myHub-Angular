import { Role } from './role';

export interface User {
  id?: number;
  token?: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  top_developer?: boolean;
  top_developer_weeks?: number;
  top_project_weeks?: number;
  user_profile?: UserProfile;
  gender?: string;
  race_ethnicity?: string;
  country?: string;
  city?: string;
  state?: string;
  zip?: string;
  projects?: Project[];
  password?: string;
  role?: string; // different from Role interface, this is a string representing the role title
}

export interface LoggedInUser {
  username: string;
  password: string;
}
export interface NewUser extends User {
  password: string;
}

export interface UserProfile {
  img: string;
  bio: string;
  portfolio_link: string;
  linkedin_link: string;
  role: Role;
}
export interface Project {
  projectImage: string;
  title: string;
  link: string;
  description: string;
  votes: number;
}
