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
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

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
    setIsMobileChatOpen(true);
  };

  const handleChatMenuAction = async (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => {
    if (action === "info") {
      setIsInfoPanelOpen(true);
      return;
    }

    if (action === "close") {
      setIsInfoPanelOpen(false);
      setIsMobileChatOpen(false);
    }

    await handleConversationMenuAction(action, conversation);
  };

  return (
    <>
      <div className="flex  w-full overflow-hidden bg-white h-[calc(100vh-68px)] md:h-[calc(100vh-110px)] md:rounded-2xl md:border md:border-slate-200 md:shadow-sm">
        <div
          className={`${
            isMobileChatOpen ? "hidden md:flex" : "flex"
          } h-full w-full shrink-0 md:w-auto`}
        >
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
        </div>

        {activeConversation ? (
          <ChatPanel
            conversation={activeConversation}
            className={isMobileChatOpen ? "flex" : "hidden md:flex"}
            showBackButton
            onBack={() => {
              setIsInfoPanelOpen(false);
              setIsMobileChatOpen(false);
            }}
            isInfoPanelOpen={isInfoPanelOpen}
            onCloseInfoPanel={() => setIsInfoPanelOpen(false)}
            onMenuAction={handleChatMenuAction}
            onRoomMemberAction={handleRoomMemberAction}
            onSendMessage={sendMessage}
            onSendMedia={sendMediaMessage}
          />
        ) : isLoading || isAccountLoading ? (
          <section className="hidden min-w-0 flex-1 items-center justify-center bg-[#F8FAFC] md:flex">
            <p className="text-sm text-slate-500">
              Loading conversations...
            </p>
          </section>
        ) : (
          <div className="hidden min-w-0 flex-1 md:flex">
            <EmptyMessagesState />
          </div>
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