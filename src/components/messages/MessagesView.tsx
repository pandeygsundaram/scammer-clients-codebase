"use client";

import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { ConversationsSidebar } from "./ConversationsSidebar";
import { useUserAccount } from "@/lib/api/hooks/useUserAccount";
import { useMessagesController } from "./hooks/useMessagesController";
import { useMessagePermissions } from "./hooks/useMessagePermissions";
import { EmptyMessagesState } from "./EmptyMessagesState";
import { AddMemberModal } from "./modals/AddMemberModal";

import type { ChatListItem } from "@/lib/api/messages";
import type { ConversationMenuAction } from "./hooks/useMessagesController";

export function MessagesView() {
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);

  const { data: accountData, isLoading: isAccountLoading } = useUserAccount();

  const { permissions } = useMessagePermissions(accountData?.user_type);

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
    addMemberConversation,
    closeAddMemberModal,
    handleMemberAdded,
    sendMessage,
    sendMediaMessage,
    handleConversationMenuAction,
    handleRoomMemberAction,
    handleConversationCreated,
    handleGroupCreated,
    handleBroadcastCreated,
  } = useMessagesController();

  const handleConversationSelect = (conversationId: number) => {
    selectConversation(conversationId);
    setIsInfoPanelOpen(false);
  };

  const handleChatMenuAction = async (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => {
    if (action === "info") {
      setIsInfoPanelOpen(true);
      return;
    }

    await handleConversationMenuAction(action, conversation);
  };

  return (
    <>
      <div className="flex h-[calc(100vh-110px)] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ConversationsSidebar
          conversations={conversations}
          archivedConversations={archivedConversations}
          activeConversationId={activeConversationId}
          activeFilters={activeFilters}
          onFilterChange={handleFilterChange}
          handleConversationMenuAction={handleConversationMenuAction}
          unReadCount={chatHistory?.unread_count || 0}
          profileData={chatHistory?.user_data}
          searchValue={searchValue}
          isLoading={isLoading}
          canCreateIndividual={permissions.canCreateIndividual}
          canCreateGroup={permissions.canCreateGroup}
          canCreateBroadcast={permissions.canCreateBroadcast}
          onSearchChange={setSearchValue}
          onConversationSelect={handleConversationSelect}
          onConversationCreated={handleConversationCreated}
          onGroupCreated={handleGroupCreated}
          onBroadcastCreated={handleBroadcastCreated}
        />

        {activeConversation ? (
          <ChatPanel
            conversation={activeConversation}
            isInfoPanelOpen={isInfoPanelOpen}
            onCloseInfoPanel={() => setIsInfoPanelOpen(false)}
            onMenuAction={handleChatMenuAction}
            onRoomMemberAction={handleRoomMemberAction}
            onSendMessage={sendMessage}
            onSendMedia={sendMediaMessage}
          />
        ) : isLoading || isAccountLoading ? (
          <section className="flex min-w-0 flex-1 items-center justify-center bg-[#F8FAFC]">
            <p className="text-sm text-slate-500">
              Loading conversations...
            </p>
          </section>
        ) : (
          <EmptyMessagesState />
        )}
      </div>

      <AddMemberModal
        isOpen={Boolean(addMemberConversation)}
        conversation={addMemberConversation}
        onClose={closeAddMemberModal}
        onMemberAdded={handleMemberAdded}
      />
    </>
  );
}