export const AuditActions = {
  PROJECT_CREATE: {
    label: "New project",
    color: "hsl(var(--chart-0))",
  },
  COMMENT_CREATE: { label: "New comment", color: "hsl(var(--chart-1))" },
  COMMENT_UPDATE: { label: "Comment updates", color: "hsl(var(--chart-2))" },
  COMMENT_DELETE: { label: "Comment deleted", color: "hsl(var(--chart-3))" },
  ISSUE_CREATE: { label: "New issue", color: "hsl(var(--chart-4))" },
  ISSUE_UPDATE: { label: "Issue updated", color: "hsl(var(--chart-5))" },
  ISSUE_RESOLVE: { label: "Issue resolved", color: "hsl(var(--chart-6))" },
  ISSUE_CLOSED: { label: "Issue closed", color: "hsl(var(--chart-7))" },
  ISSUE_DELETE: { label: "Issue deleted", color: "hsl(var(--chart-7))" },
  PR_CREATED: { label: "Pull request created", color: "hsl(var(--chart-8))" },
  PR_ACCEPT: { label: "Pull request accepted", color: "hsl(var(--chart-9))" },
  PR_REJECT: { label: "Pull request rejected", color: "hsl(var(--chart-10))" },
  PR_DELETE: { label: "Pull request deleted", color: "hsl(var(--chart-11))" },
} as const;

/* enums */
export type AuditAction = keyof typeof AuditActions;

export enum PrStatus {
  OPEN = "OPEN",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  DELETED = "DELETED",
}

export enum IssueStatus {
  Ouvert = "Ouvert",
  En_cours = "En_cours",
  Résolu = "Résolu",
  Fermé = "Fermé",
}

export const IssueStatusList = [
  "Ouvert",
  "En_cours",
  "Résolu",
  "Fermé",
] as const;

export enum IssuePriority {
  Urgent = "Urgent",
  Prioritaire = "Prioritaire",
  Secondaire = "Secondaire",
  Facultatif = "Facultatif",
}
export const IssuePriorityList = [
  "Urgent",
  "Prioritaire",
  "Secondaire",
  "Facultatif",
] as const;

export enum Role {
  ADMIN = "ADMIN",
  DEVELOPER = "DEVELOPER",
  USER = "USER",
  SUPER_ADMIN = "SUPER_ADMIN",
}

export const UserRolesList = [
  "ADMIN",
  "DEVELOPER",
  "USER",
  "SUPER_ADMIN",
] as const;

export type PrRequest = {
  prTitle: string;
  prDescription?: string;
  creatorMatricule: string;
  projectId: number | string;
};

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  matricule: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

/* Pageable java thing  */
export type Page<T> = {
  content: T[];
  pageable: Pageable;
  totalPages: number;
  totalElements: number;
  last: boolean;
  size: number;
  number: number;
  sort: Sort;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
};

type Pageable = {
  sort: Sort;
  pageNumber: number;
  pageSize: number;
  offset: number;
  paged: boolean;
  unpaged: boolean;
};

type Sort = {
  sorted: boolean;
  unsorted: boolean;
  empty: boolean;
};

export interface ReactArboristNode {
  id: number | string;
  name: string;
  fileSize?: number | null;
  mimeType?: string | null;
  lockedBy?: string | null;
  lockedAt?: string | null;
  isRootDir?: boolean | undefined;
  isDirectory: boolean;
  children: ReactArboristNode[];
}

/* data */
export type AuditLog = {
  id: number;
  user_matricule: string;
  action: AuditAction;
  details: string;
  createdAt: Date;
};

export type FileVersionDTO = {
  id: number;
  fileId: number;
  versionNumber: number;
  hash: string;
  isDelta?: boolean | null;
  fileSize: number;
  createdAt: Date;
  creator: LightUser;
  isDeleted: boolean;
};

export type FileDTO = {
  id: number;
  name: string;
  hash: string;
  fileSize?: number;
  directory: DirectoryDTO;
  createdAt: Date;
  updatedAt: Date;
  lastVersion: FileVersionDTO;
  isPrFile: boolean;
  isDeleted: boolean;
};
export type DirectoryDTO = {
  id: number;
  name: string;
  project: { id: number };
  parent: { id: number; name: string };
  createdAt: Date;
  updatedAt: Date;
};

export type Comment = {
  id: number;
  text: string;
  isDeleted: boolean;
  user: LightUser;
  createdAt: Date;
  updatedAt: Date;
};

export type Project = {
  id: number;
  name: string;
  description: string;
  creator: LightUser;
  createdAt: Date;
  rootDir: Omit<DirectoryDTO, "project">;
  members: LightUser[];
};

export type PullRequestFile = {
  id: number;
  pull_request_id: number;
  file_version_id: number;
};

export type PullRequestBase = {
  id: number;
  project: { id: number };
  title: string;
  description: string;
  creator?: LightUser;
  status: PrStatus;
  createdAt: Date;
  updatedAt: Date;
};
export type OnlyPrsForPrTableDTO = PullRequestBase & {
  changesMade: number;
};
export type PullRequestDTO = PullRequestBase & {
  prChanges: PrChangesDTO[];
};

export type PullRequestMoreDTO = PullRequestBase & {
  prChanges: PrChangesMoreDTO[];
};
export type PrChangesDTO = {
  id: number;
  pullRequestId: number;
  changeType: PrChangeType;
  fileId?: number;
  directoryId?: number;
  newName?: string;
  newFileVersionId?: number;
  createdAt: Date;
};
export type PrChangesMoreDTO = {
  id: number;
  pullRequestId: number;
  changeType: PrChangeType;
  createdAt: Date;
  newName?: string;
  file?: FileDTO;
  directory?: DirectoryDTO;
  newFileVersion?: FileVersionDTO;
};
export type PrChangeType =
  | "DIR_UPDATE"
  | "DIR_DELETE"
  | "DIR_RENAME"
  | "ADD_FILE"
  | "ADD_DIR"
  | "FILE_RENAME"
  | "FILE_UPDATE"
  | "FILE_DELETE"
  | "PROJECT_UPDATE"
  | "PROJECT_CREATE";

export type Issue = {
  id: number;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  isDeleted: boolean;
  reporter: LightUser;
  assignee: LightUser;
  createdAt: Date;
  updatedAt: Date;
  project?: { id: number; name: string };
};
export type IssueDTO = {
  id?: number;
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  reporterMatricule?: string;
  assigneeMatricule?: string;
  projectId?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export type User = {
  matricule: string;
  email: string;
  password_hash: string;
  role: Role;
  createdAt: Date;
  updated_at: string;
  is_deleted: number;
};

export type LightUser = {
  matricule: string;
  email: string;
  role: Role;
  createdAt: Date;
  username: string;
};

export type DateContributions = {
  date: string;
  totalContributions: number;
  actions: ActionCount[];
};
export type ActionCount = {
  action: string;
  count: number;
};
export type DateIssuesAndPrChanges = {
  issues: IssueDTO[];
  prChanges: PrChangesMoreDTO[];
};
export type OverviewStats = {
  stats: StatsCardDTO;
  dailyActivity: DailyActivityDTO[];
};
export type StatsCardDTO = {
  totalPRs: number;
  prsByStatus: Record<PrStatus, number>;
  totalIssues: number;
  issuesByStatus: Record<IssueStatus, number>;
  issuesByPriority: Record<IssuePriority, number>;
  deletedIssuesCount: number;
  totalComments: number;
};
export type DailyActivityDTO = {
  date: string;
  activities: Record<AuditAction, number>;
};

export type RadarChartDataDTO = {
  prActivity: number;
  issueActivity: number;
  commentActivity: number;
  codeChanges: number;
  collaborationScore: number;
};
export type DeveloperStatsDTO = {
  user: LightUser;
  prsCreated: number;
  prsApproved: number;
  issuesReported: number;
  issuesResolved: number;
  commentsCount: number;
  radarData: RadarChartDataDTO;
};
export type DevelopersStatsDTO = {
  developers: DeveloperStatsDTO[];
};
