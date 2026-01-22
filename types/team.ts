export interface ITeamMember {
  ID: string;
  CREATED_AT: string;
  FNAME: string | null;
  LNAME: string | null;
  EMAIL: string | null;
  ROLE: string | null;
  STATUS: string | null;
  UUID: string | null;
  TEAM_ID: string | null;
}

export interface ITeamAuditLog {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string | null;
  TM_ID: string | null;
  TM_EMAIL: string | null;
  MODULE: string | null;
  ACTION: string | null;
  PROJECT: string | null;
  RELEVANT_ID: string | null;
  RELEVANT_LABEL: string | null;
  METADATA: Record<string, any> | null;
  TEAM_ID: string | null;
}

export interface ITeam {
  ID: string;
  CREATED_AT: string;
  NAME: string;
  MEMBERS_COUNT?: number;
}
