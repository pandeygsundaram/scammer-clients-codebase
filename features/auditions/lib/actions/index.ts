/**
 * Action Handlers for Audition Management
 * Centralized business logic for all audition-related operations
 */

import {
  AuditionRole,
  Application,
  Project,
  CreateAuditionFormData,
  CreateProjectFormData,
  ApplicationStatus,
  AuditionStatus,
  PaginatedResponse,
  AuditionStatistics,
  AuditionFilterOptions,
  ApplicationFilterOptions,
  SortOptions,
  PaginationOptions,
} from "../utils/types";
import { auditionService } from "../api/audition";

// ============================================================================
// RESULT TYPES FOR CONSISTENT ERROR HANDLING
// ============================================================================

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; details?: any };

// ============================================================================
// PROJECT ACTION HANDLERS
// ============================================================================

export class ProjectActionHandler {
  static async createProject(
    data: CreateProjectFormData,
  ): Promise<ActionResult<Project>> {
    try {
      const response: any = await auditionService.createProject(data);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to create project",
        details: error,
      };
    }
  }

  static async fetchProject(id: string): Promise<ActionResult<Project>> {
    try {
      const response: any = await auditionService.getProjectById(id);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch project",
        details: error,
      };
    }
  }

  static async fetchAllProjects(
    pagination?: PaginationOptions,
  ): Promise<ActionResult<PaginatedResponse<Project>>> {
    try {
      const response: any = await auditionService.getProjects(pagination);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch projects",
        details: error,
      };
    }
  }

  static async updateProject(
    id: string,
    data: Partial<CreateProjectFormData>,
  ): Promise<ActionResult<Project>> {
    try {
      const response: any = await auditionService.updateProject(id, data);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to update project",
        details: error,
      };
    }
  }

  static async deleteProject(id: string): Promise<ActionResult<void>> {
    try {
      await auditionService.deleteProject(id);
      return { success: true, data: undefined };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to delete project",
        details: error,
      };
    }
  }
}

// ============================================================================
// AUDITION ACTION HANDLERS
// ============================================================================

export class AuditionActionHandler {
  static async createAudition(
    data: any,
  ): Promise<ActionResult<AuditionRole>> {
    try {
      // Validate required fields
      if (!data.projectId || !data.roleName) {
        throw new Error("Project ID and Role Name are required");
      }

      const response: any = await auditionService.createAudition(data);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to create audition",
        details: error,
      };
    }
  }

  static async fetchAudition(id: string): Promise<ActionResult<AuditionRole>> {
    try {
      const response: any = await auditionService.getAuditionById(id);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch audition",
        details: error,
      };
    }
  }

  // static async fetchAuditions(
  //   filters?: AuditionFilterOptions,
  //   sort?: any,
  //   pagination?: any,
  // ): Promise<ActionResult<PaginatedResponse<AuditionRole>>> {
  //   try {
  //     const response: any = await auditionService.getAuditions(
  //       filters,
  //       sort,
  //       pagination,
  //     );
  //     return { success: true, data: response };
  //   } catch (error: any) {
  //     return {
  //       success: false,
  //       error: "Failed to fetch auditions",
  //       details: error,
  //     };
  //   }
  // }

  static async updateAudition(
    id: string,
    data: Partial<any>,
  ): Promise<ActionResult<AuditionRole>> {
    try {
      const response: any = await auditionService.updateAudition(id, data);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to update audition",
        details: error,
      };
    }
  }

  static async updateAuditionStatus(
    id: string,
    status: AuditionStatus,
  ): Promise<ActionResult<AuditionRole>> {
    try {
      const response: any = await auditionService.updateAuditionStatus(id, status);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to update audition status",
        details: error,
      };
    }
  }

  static async deleteAudition(id: string): Promise<ActionResult<void>> {
    try {
      await auditionService.deleteAudition(id);
      return { success: true, data: undefined };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to delete audition",
        details: error,
      };
    }
  }

  static async duplicateAudition(
    id: string,
  ): Promise<ActionResult<AuditionRole>> {
    try {
      const response: any = await auditionService.duplicateAudition(id);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to duplicate audition",
        details: error,
      };
    }
  }

  static async publishAudition(
    id: string,
  ): Promise<ActionResult<AuditionRole>> {
    return this.updateAuditionStatus(id, AuditionStatus.PUBLISHED);
  }

  static async closeAudition(id: string): Promise<ActionResult<AuditionRole>> {
    return this.updateAuditionStatus(id, AuditionStatus.CLOSED);
  }

  static async pauseAudition(id: string): Promise<ActionResult<AuditionRole>> {
    return this.updateAuditionStatus(id, AuditionStatus.PAUSED);
  }
}

// ============================================================================
// APPLICATION ACTION HANDLERS
// ============================================================================

// export class ApplicationActionHandler {
//   static async fetchApplications(
//     roleId: string,
//     filters?: ApplicationFilterOptions,
//     sort?: SortOptions,
//     pagination?: PaginationOptions,
//   ): Promise<ActionResult<PaginatedResponse<Application>>> {
//     try {
//       const response: any = await auditionService.getApplications(
//         roleId,
//         filters,
//         sort,
//         pagination,
//       );
//       return { success: true, data: response };
//     } catch (error: any) {
//       return {
//         success: false,
//         error: "Failed to fetch applications",
//         details: error,
//       };
//     }
//   }

//   static async fetchApplicationById(
//     applicationId: string,
//   ): Promise<ActionResult<Application>> {
//     try {
//       const response: any = await auditionService.getApplicationById(applicationId);
//       return { success: true, data: response };
//     } catch (error: any) {
//       return {
//         success: false,
//         error: "Failed to fetch application",
//         details: error,
//       };
//     }
//   }

//   static async updateApplicationStatus(
//     applicationId: string,
//     status: ApplicationStatus,
//     notes?: string,
//   ): Promise<ActionResult<Application>> {
//     try {
//       const response: any = await auditionService.updateApplicationStatus(
//         applicationId,
//         status,
//         notes,
//       );
//       return { success: true, data: response };
//     } catch (error: any) {
//       return {
//         success: false,
//         error: "Failed to update application status",
//         details: error,
//       };
//     }
//   }

//   static async shortlistApplication(
//     applicationId: string,
//   ): Promise<ActionResult<Application>> {
//     return this.updateApplicationStatus(
//       applicationId,
//       ApplicationStatus.SHORTLISTED,
//     );
//   }

//   static async rejectApplication(
//     applicationId: string,
//     notes?: string,
//   ): Promise<ActionResult<Application>> {
//     return this.updateApplicationStatus(
//       applicationId,
//       ApplicationStatus.REJECTED,
//       notes,
//     );
//   }

//   static async scheduleInterview(
//     applicationId: string,
//     interviewData: any,
//   ): Promise<ActionResult<Application>> {
//     try {
//       const response: any = await auditionService.scheduleInterview(
//         applicationId,
//         interviewData,
//       );
//       return { success: true, data: response };
//     } catch (error: any) {
//       return {
//         success: false,
//         error: "Failed to schedule interview",
//         details: error,
//       };
//     }
//   }

//   static async bulkUpdateApplications(
//     applicationIds: string[],
//     status: ApplicationStatus,
//     notes?: string,
//   ): Promise<ActionResult<void>> {
//     try {
//       await auditionService.bulkUpdateApplications(
//         applicationIds,
//         status,
//         notes,
//       );
//       return { success: true, data: undefined };
//     } catch (error: any) {
//       return {
//         success: false,
//         error: "Failed to bulk update applications",
//         details: error,
//       };
//     }
//   }
// }

// ============================================================================
// STATISTICS ACTION HANDLERS
// ============================================================================

export class StatisticsActionHandler {
  static async fetchAuditionStatistics(): Promise<
    ActionResult<AuditionStatistics>
  > {
    try {
      const response: any = await auditionService.getStatistics();
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch statistics",
        details: error,
      };
    }
  }

  static async fetchProjectMetrics(
    projectId: string,
  ): Promise<ActionResult<any>> {
    try {
      const response: any = await auditionService.getProjectMetrics(projectId);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch project metrics",
        details: error,
      };
    }
  }

  static async fetchRoleMetrics(roleId: string): Promise<ActionResult<any>> {
    try {
      const response: any = await auditionService.getRoleMetrics(roleId);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch role metrics",
        details: error,
      };
    }
  }
}

// ============================================================================
// COLLABORATION ACTION HANDLERS
// ============================================================================

export class CollaborationActionHandler {
  static async addComment(
    roleId: string,
    content: string,
  ): Promise<ActionResult<any>> {
    try {
      const response: any = await auditionService.addComment(roleId, content);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to add comment",
        details: error,
      };
    }
  }

  static async fetchComments(roleId: string): Promise<ActionResult<any[]>> {
    try {
      const response: any = await auditionService.getComments(roleId);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to fetch comments",
        details: error,
      };
    }
  }

  static async shareAudition(
    roleId: string,
    recipientEmails: any,
  ): Promise<ActionResult<void>> {
    try {
      await auditionService.shareAudition(roleId, recipientEmails);
      return { success: true, data: undefined };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to share audition",
        details: error,
      };
    }
  }

  static async exportAuditionData(
    roleId: string,
    format: "pdf" | "csv",
  ): Promise<ActionResult<Blob>> {
    try {
      const response: any = await auditionService.exportAuditionData(roleId, format);
      return { success: true, data: response };
    } catch (error: any) {
      return {
        success: false,
        error: "Failed to export data",
        details: error,
      };
    }
  }
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export class ValidationHelper {
  static validateAuditionForm(data: CreateAuditionFormData): string[] {
    const errors: string[] = [];

    if (!data.projectId?.trim()) errors.push("Project is required");
    if (!data.roleName?.trim()) errors.push("Role name is required");
    if (!data.character.playingAgeMin || data.character.playingAgeMin < 0)
      errors.push("Minimum age must be specified");
    if (
      !data.character.playingAgeMax ||
      data.character.playingAgeMax <= data.character.playingAgeMin
    )
      errors.push("Maximum age must be greater than minimum age");
    if (!data.auditionDetails.startDate)
      errors.push("Audition start date is required");
    if (!data.auditionDetails.endDate)
      errors.push("Audition end date is required");
    if (
      new Date(data.auditionDetails.endDate) <
      new Date(data.auditionDetails.startDate)
    )
      errors.push("End date must be after start date");
    if (!data.shootingSchedule.startDate)
      errors.push("Shooting start date is required");
    if (!data.shootingSchedule.location?.trim())
      errors.push("Shooting location is required");

    return errors;
  }

  static validateProjectForm(data: CreateProjectFormData): string[] {
    const errors: string[] = [];

    if (!data.title?.trim()) errors.push("Project title is required");
    if (data.genre?.length === 0) errors.push("At least one genre is required");
    if (data.language?.length === 0)
      errors.push("At least one language is required");
    if (!data.contact.email?.includes("@"))
      errors.push("Valid email is required");
    if (!data.contact.phone?.trim()) errors.push("Phone number is required");
    if (!data.production.directorName?.trim())
      errors.push("Director name is required");

    return errors;
  }
}

// ============================================================================
// DATA TRANSFORMATION HELPERS
// ============================================================================

export class DataTransformer {
  static formatAuditionForDisplay(audition: AuditionRole): any {
    return {
      ...audition,
      formattedDate: new Date(audition.createdAt).toLocaleDateString(),
      displayStatus:
        audition.status.charAt(0).toUpperCase() + audition.status.slice(1),
      applicationPercentage: audition.totalApplications > 0 ? 75 : 0,
    };
  }

  static formatApplicationForDisplay(application: Application): any {
    return {
      ...application,
      formattedDate: new Date(application.appliedAt).toLocaleDateString(),
      displayStatus:
        application.status.charAt(0).toUpperCase() +
        application.status.slice(1),
    };
  }

  static parseFilterQuery(query: string): AuditionFilterOptions {
    // Parse URL query parameters or search string to create filter options
    const filters: AuditionFilterOptions = {};

    if (query.includes("crew")) filters.isForCrew = true;
    if (query.includes("cast")) filters.isForCrew = false;

    return filters;
  }
}
