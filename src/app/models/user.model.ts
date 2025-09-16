export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  isActive: boolean;
  role: Role;
  createdAt: string;
  lastLogin?: string;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  type: RoleType;
  isActive: boolean;
}

export enum RoleType {
  ADMINISTRATOR = 'ADMINISTRATOR',
  RISK_OFFICER = 'RISK_OFFICER',
  MANAGER = 'MANAGER'
}