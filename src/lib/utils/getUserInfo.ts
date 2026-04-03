// lib/utils/getUserInfo.ts
import { getWorkspaceRouteForAccountType } from '../api/accountType';

export interface UserInfo {
  name: string;
  email: string;
  role: string;
  accountType: string;
  workspaceRoute: string;
}

export function getUserInfo(): UserInfo {
  // Try to get user data from localStorage
  const userDataStr = localStorage.getItem('cineartery_user_data');
  const selectedAccountTypeStr = sessionStorage.getItem('selectedAccountType');
  
  let userName = 'User';
  let userEmail = 'user@cineartery.com';
  
  if (userDataStr) {
    try {
      const userData = JSON.parse(userDataStr);
      userName = userData.name || 'User';
      userEmail = userData.email || 'user@cineartery.com';
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
  }
  
  let accountType = 'Agency';
  let workspaceRoute = '/marketing';
  
  if (selectedAccountTypeStr) {
    try {
      const accountTypeData = JSON.parse(selectedAccountTypeStr);
      accountType = accountTypeData.name || 'Agency';
      workspaceRoute = getWorkspaceRouteForAccountType(accountType);
    } catch (e) {
      console.error('Error parsing account type:', e);
    }
  }
  
  return {
    name: userName,
    email: userEmail,
    role: 'Admin',
    accountType: accountType,
    workspaceRoute: workspaceRoute,
  };
}
