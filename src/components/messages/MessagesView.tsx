"use client";

import { useEffect, useMemo, useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { ConversationsSidebar } from "./ConversationsSidebar";
import { useUserAccount } from "@/lib/api/hooks/useUserAccount";
import { useMessagesController } from "./hooks/useMessagesController";
import { useMessagePermissions } from "./hooks/useMessagePermissions";
import { EmptyMessagesState } from "./EmptyMessagesState";
import { AddMemberModal } from "./modals/AddMemberModal";
import { messagesAPI } from "@/lib/api/messages";
import { useSelectedMovieStore } from "@/store/useSelectedMovieStore";
import type { ChatListItem } from "@/lib/api/messages";
import type { ConversationMenuAction } from "./hooks/useMessagesController";

type MessagesViewProps = {
  movieIdFromUrl?: string | null;
};

export function MessagesView({ movieIdFromUrl }: MessagesViewProps) {
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [infoPanelRefreshKey, setInfoPanelRefreshKey] = useState(0);

  const { data: accountData, isLoading: isAccountLoading } = useUserAccount();

  const { permissions } = useMessagePermissions(accountData?.user_type);

  const { movies, setMovies, clearMovies } = useSelectedMovieStore();

  const normalizedUserType = String(accountData?.user_type || "").toLowerCase();
  const isProducer = normalizedUserType === "producer";

  const normalizedMovieIdFromUrl = useMemo(
    () => movieIdFromUrl?.trim() || null,
    [movieIdFromUrl],
  );

  const activeMovieId = normalizedMovieIdFromUrl;

  const {
    conversations,
    archivedConversations,
    chatHistory,
    activeConversation,
    activeConversationId,
    activeFilters,
    searchValue,
    chatWebSocketStatus,
    retryChatWebSocket,
    messages,
    isLoading,
    setSearchValue,
    handleFilterChange,
    selectConversation,
    addMemberConversation,
    closeAddMemberModal,
    handleMemberAdded,
    sendMessage,
    sendMediaMessage,
    editMessage,
    forwardMessage,
    handleMessageMenuAction,
    handleConversationMenuAction,
    handleRoomMemberAction,
    handleConversationCreated,
    handleGroupCreated,
    handleBroadcastCreated,
  } = useMessagesController({
    movie: activeMovieId,
  });

  const profileData = useMemo(() => {
    const cd = chatHistory?.user_data;

    return {
      id: cd?.id || "",
      name:
        cd?.name ||
        accountData?.user?.full_name ||
        accountData?.registered_name ||
        accountData?.screen_name ||
        "",
      image: cd?.image || accountData?.image || "",
      department: cd?.department || "",
      subdepartment: cd?.subdepartment || "",
      user_type: cd?.user_type || accountData?.user_type || "",
    };
  }, [chatHistory?.user_data, accountData]);

  useEffect(() => {
    if (!isProducer) {
      clearMovies();
      return;
    }

    let isMounted = true;

    const loadMovies = async () => {
      const movieList = await messagesAPI.getMovies();

      if (!isMounted) return;

      setMovies(movieList);
    };

    void loadMovies();

    return () => {
      isMounted = false;
    };
  }, [isProducer, setMovies, clearMovies]);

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
const handleAddMemberComplete = async (
  user: Parameters<typeof handleMemberAdded>[0],
  conversation: Parameters<typeof handleMemberAdded>[1],
) => {
  await handleMemberAdded(user, conversation);
  setInfoPanelRefreshKey((current) => current + 1);
};

const handleRoomMemberActionComplete: typeof handleRoomMemberAction = async (
  params,
) => {
  await handleRoomMemberAction(params);
  setInfoPanelRefreshKey((current) => current + 1);
};
  return (
    <>
      <div className="flex h-[calc(100vh-68px)] w-full overflow-hidden bg-white md:h-[calc(100vh-110px)] md:rounded-2xl md:border md:border-slate-200 md:shadow-sm">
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
            profileData={profileData}
            searchValue={searchValue}
            isLoading={isLoading}
            selectedMovieId={activeMovieId}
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
            messages={messages}
            conversationsForForward={[...conversations, ...archivedConversations]}
            chatWebSocketStatus={chatWebSocketStatus}
            onRetryConnection={retryChatWebSocket}
            className={isMobileChatOpen ? "flex" : "hidden md:flex"}
            showBackButton
            onBack={() => {
              setIsInfoPanelOpen(false);
              setIsMobileChatOpen(false);
            }}
            isInfoPanelOpen={isInfoPanelOpen}
            onCloseInfoPanel={() => setIsInfoPanelOpen(false)}
            infoPanelRefreshKey={infoPanelRefreshKey}
            onMenuAction={handleChatMenuAction}
            onRoomMemberAction={handleRoomMemberAction}
            onSendMessage={sendMessage}
            onSendMedia={sendMediaMessage}
            onEditMessage={editMessage}
            onMessageAction={handleMessageMenuAction}
            onForwardMessage={forwardMessage}
            movies={movies}
            selectedMovieId={activeMovieId}
            canSelectMovie={isProducer && activeMovieId == null}
          />
        ) : isLoading || isAccountLoading ? (
          <section className="hidden min-w-0 flex-1 items-center justify-center bg-[#F8FAFC] md:flex">
            <p className="text-sm text-slate-500">Loading conversations...</p>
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
       
        onMemberAdded={handleAddMemberComplete}
      />
    </>
  );
}