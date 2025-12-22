  export interface WorkspaceSettings {
    id: string;
    user_id: string;
    custom_ad_pricing: number;
    created_at: string;
    updated_at: string;
  }

  export const workspaceSettingsAPI = {
    async get(): Promise<WorkspaceSettings> {
      return {
        id: '1',
        user_id: '1',
        custom_ad_pricing: 26,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    },


    async update(customAdPricing: number): Promise<WorkspaceSettings> {
      return {
        id: '1',
        user_id: '1',
        custom_ad_pricing: customAdPricing,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    },
  };
