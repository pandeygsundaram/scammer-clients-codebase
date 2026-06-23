"use client";

import { ChatPanel } from "./ChatPanel";
import { ConversationsSidebar } from "./ConversationsSidebar";
import { useUserAccount } from "@/lib/api/hooks/useUserAccount";
import { useMessagesController } from "./hooks/useMessagesController";
import { useMessagePermissions } from "./hooks/useMessagePermissions";
import { EmptyMessagesState } from "./EmptyMessagesState";


export function MessagesView() {
  const {
    data: accountData,
    isLoading: isAccountLoading,
  } = useUserAccount();

  const {
    permissions,
    userType,
  } = useMessagePermissions(
    accountData?.user_type,
  );

const {
  conversations,
  archivedConversations,
  chatHistory,
  activeConversation,
  activeConversationId,
  activeFilters,
  searchValue,
  isLoading,
  setSearchValue,
  handleFilterChange,
  selectConversation,
  
  sendMessage,
  sendMediaMessage,
  handleConversationMenuAction,
  handleConversationCreated,
  handleGroupCreated,
  handleBroadcastCreated,
} = useMessagesController();

  return (
    <div
  
      className="flex h-[calc(100vh-110px)] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
  <ConversationsSidebar
  conversations={conversations}
  archivedConversations={archivedConversations}
  activeConversationId={activeConversationId}
  activeFilters={activeFilters}
onFilterChange={handleFilterChange}
handleConversationMenuAction={handleConversationMenuAction}
unReadCount={chatHistory?.unread_count || 0}
profileData={chatHistory?.user_data }

  searchValue={searchValue}
  isLoading={isLoading}
  canCreateIndividual={
    permissions.canCreateIndividual
  }
  canCreateGroup={
    permissions.canCreateGroup
  }
  canCreateBroadcast={
    permissions.canCreateBroadcast
  }
  onSearchChange={setSearchValue}
  
  onConversationSelect={selectConversation}
  onConversationCreated={
    handleConversationCreated
  }
  onGroupCreated={handleGroupCreated}
  onBroadcastCreated={
    handleBroadcastCreated
  }
/>

{activeConversation ? (
  <ChatPanel
    conversation={activeConversation}
    onMenuAction={handleConversationMenuAction}
    onSendMessage={sendMessage}
    onSendMedia={sendMediaMessage}
  />
) : isLoading || isAccountLoading ? (
  <section className="flex min-w-0 flex-1 items-center justify-center bg-[#F8FAFC]">
    <p className="text-sm text-slate-500">Loading conversations...</p>
  </section>
) : (
  <EmptyMessagesState />
)}
    </div>
  );
}