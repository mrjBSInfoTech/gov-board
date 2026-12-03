import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  deleteRoomMessage,
  fetchRoomMembers,
  fetchRoomLevel,
  fetchRoomMessages,
  sendRoomMessage,
  toggleRoomMessageReaction,
} from "../../api/roomAPI";
import RoomChatFilesDialog from "./RoomChatFilesDialog";
import RoomMembersDialog from "./RoomMembersDialog";
import RoomMemberKickDialog from "./RoomMemberKickDialog";
import RoomToolsLauncher from "./RoomToolsLauncher";
import CalendarEventsDialog from "./CalendarEventsDialog";
import RoomBudgetContributionsDialog from "./RoomBudgetContributionsDialog";
import StudentPromoteDialog from "../admin/Student/StudentPromoteDialog";
import AccountDemote from "../admin/Account/AccountDemote";
import { promoteStudent } from "../../api/admin/studentAPI";
import { demoteAccount } from "../../api/admin/accountAPI";
import { kickRoomMember } from "../../api/admin/roomAPI";
import { API_BASE_URL } from "../../api/apiBaseURL";
import { getAnnouncementImages } from "../../utils/announcementImages";

const FILE_BASE_URL = `${API_BASE_URL}/uploads/officer/uploadAnnouncement`;
const GOVERNANCE_IMAGE_BASE_URL = `${API_BASE_URL}/uploads/admin/governanceAnnouncement`;
const MAX_CHAT_MEDIA_SIZE = 50 * 1024 * 1024;
const CHAT_MEDIA_EXTENSIONS = new Set([
  "jpg", "jpeg", "png", "gif", "webp",
  "mp4", "webm", "mov",
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
  "odt", "ods", "odp", "rtf", "txt", "csv", "zip",
]);

export default function RoomTabs({
  announcements,
  roomId,
  canManageMembers = false,
  canSubmitBudgetContributions = false,
  budgetContributorType = "student",
}) {
  const [chatFilesOpen, setChatFilesOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const [messages, setMessages] = useState([]);
  const [roomLevel, setRoomLevel] = useState(null);
  const [roomLevelError, setRoomLevelError] = useState("");
  const [members, setMembers] = useState([]);
  const [message, setMessage] = useState("");
  const [chatMedia, setChatMedia] = useState(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [sending, setSending] = useState(false);
  const [reactingMessageId, setReactingMessageId] = useState(null);
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const [error, setError] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [promotePosition, setPromotePosition] = useState("");
  const [promoteDialogOpen, setPromoteDialogOpen] = useState(false);
  const [promoteError, setPromoteError] = useState("");
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [demoteDialogOpen, setDemoteDialogOpen] = useState(false);
  const [kickDialogOpen, setKickDialogOpen] = useState(false);
  const [kickingMember, setKickingMember] = useState(false);
  const messageLoadSequence = useRef(0);
  const canReact =
    Number(roomLevel?.room_id) === Number(roomId) &&
    Boolean(roomLevel?.reactions_unlocked);

  const loadMessages = useCallback(
    async (showLoading = false) => {
      if (!roomId) return;

      const requestSequence = ++messageLoadSequence.current;
      if (showLoading) setLoadingMessages(true);
      try {
        const nextMessages = await fetchRoomMessages(roomId);
        if (requestSequence === messageLoadSequence.current) {
          setMessages(nextMessages);
          setError((currentError) =>
            currentError === "Internal server error" ||
            currentError === "Unable to load room messages"
              ? ""
              : currentError,
          );
        }
      } catch (err) {
        if (requestSequence === messageLoadSequence.current) {
          setError(err.message || "Unable to load room messages.");
        }
      } finally {
        if (requestSequence === messageLoadSequence.current) {
          setLoadingMessages(false);
        }
      }
    },
    [roomId],
  );

  const loadMembers = useCallback(() => {
    if (!roomId) return;

    setLoadingMembers(true);
    fetchRoomMembers(roomId)
      .then(setMembers)
      .catch((err) => setError(err.message))
      .finally(() => setLoadingMembers(false));
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;

    void loadMessages(true);
    loadMembers();
  }, [loadMembers, loadMessages, roomId]);

  useEffect(() => {
    if (!roomId) return undefined;

    let active = true;
    const loadLevel = async () => {
      try {
        const nextLevel = await fetchRoomLevel(roomId);
        if (active) {
          setRoomLevel(nextLevel);
          setRoomLevelError("");
        }
      } catch (loadError) {
        if (active) {
          console.error("Unable to load room level for chat:", loadError);
          setRoomLevel(null);
          setRoomLevelError(
            loadError.message || "Unable to verify the room level.",
          );
        }
      }
    };

    setRoomLevel(null);
    setRoomLevelError("");
    void loadLevel();

    const handleRoomXpUpdated = (event) => {
      if (Number(event.detail?.roomId) === Number(roomId)) {
        void loadLevel();
      }
    };
    window.addEventListener("room-xp-updated", handleRoomXpUpdated);

    return () => {
      active = false;
      window.removeEventListener("room-xp-updated", handleRoomXpUpdated);
    };
  }, [roomId]);

  useEffect(() => {
    if (!roomId || !chatFilesOpen) return undefined;

    let cancelled = false;
    let timeoutId;
    const pollMessages = async () => {
      await loadMessages();
      if (!cancelled) {
        timeoutId = setTimeout(pollMessages, 3000);
      }
    };

    void pollMessages();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [chatFilesOpen, loadMessages, roomId]);

  const sharedItems = useMemo(
    () =>
      announcements.reduce(
        (items, announcement) => {
          const imageBaseUrl =
            announcement.source_type === "governance"
              ? GOVERNANCE_IMAGE_BASE_URL
              : FILE_BASE_URL;
          getAnnouncementImages(announcement).forEach((image) => {
            items.media.push({
              id: `image-${announcement.announcement_id}-${image}`,
              name: image,
              url: `${imageBaseUrl}/${encodeURIComponent(image)}`,
              type: "image",
            });
          });
          if (announcement.link) {
            items.links.push({
              id: `link-${announcement.announcement_id}`,
              name: announcement.link,
              url: announcement.link.startsWith("http")
                ? announcement.link
                : `https://${announcement.link}`,
            });
          }
          return items;
        },
        { media: [], links: [] },
      ),
    [announcements],
  );

  const chatAttachments = useMemo(
    () =>
      messages
        .filter((item) => item.media_url)
        .map((item) => ({
          id: `chat-${item.message_id}`,
          name: item.media_name || "Chat attachment",
          url: `${API_BASE_URL}${item.media_url}`,
          type: item.media_type,
        })),
    [messages],
  );

  const sharedMedia = useMemo(
    () => [
      ...sharedItems.media,
      ...chatAttachments.filter(
        (item) => item.type === "image" || item.type === "video",
      ),
    ],
    [chatAttachments, sharedItems.media],
  );

  const sharedFiles = useMemo(
    () => chatAttachments.filter((item) => item.type === "file"),
    [chatAttachments],
  );

  const sharedLinks = sharedItems.links;

  const handleSend = async (event) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if ((!trimmedMessage && !chatMedia) || sending) return;

    setSending(true);
    setError("");
    try {
      const createdMessage = await sendRoomMessage(
        roomId,
        trimmedMessage,
        chatMedia,
      );
      setMessages((currentMessages) => [...currentMessages, createdMessage]);
      setMessage("");
      setChatMedia(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleReactToMessage = async (messageId, emoji) => {
    if (!roomId || reactingMessageId !== null) return;

    setReactingMessageId(messageId);
    setError("");
    try {
      await toggleRoomMessageReaction(roomId, messageId, emoji);
      await loadMessages();
    } catch (err) {
      setError(err.message || "Unable to update message reaction.");
    } finally {
      setReactingMessageId(null);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!roomId || deletingMessageId !== null) return;

    setDeletingMessageId(messageId);
    setError("");
    try {
      await deleteRoomMessage(roomId, messageId);
      setMessages((currentMessages) =>
        currentMessages.filter((item) => item.message_id !== messageId),
      );
      await loadMessages();
    } catch (err) {
      setError(err.message || "Unable to delete message.");
    } finally {
      setDeletingMessageId(null);
    }
  };

  const handleChatMediaChange = (file) => {
    setError("");
    setChatMedia(null);
    if (!file) return;
    if (file && file.size > MAX_CHAT_MEDIA_SIZE) {
      setError("Media files must be 50 MB or smaller.");
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !CHAT_MEDIA_EXTENSIONS.has(extension)) {
      setError("This file type is not supported in room chat.");
      return;
    }
    setChatMedia(file);
  };

  const clearError = () => setError("");

  const handlePromote = (member) => {
    setMembersOpen(false);
    setSelectedMember(member);
    setPromotePosition("");
    setPromoteError("");
    setRequiresConfirmation(false);
    setPromoteDialogOpen(true);
  };

  const handleConfirmPromotion = async (
    confirmReplace = requiresConfirmation,
  ) => {
    if (!selectedMember || !promotePosition) return;

    try {
      await promoteStudent(
        selectedMember.member_id,
        promotePosition,
        confirmReplace === true,
        roomId,
      );
      setPromoteDialogOpen(false);
      setSelectedMember(null);
      setPromotePosition("");
      setRequiresConfirmation(false);
      loadMembers();
      window.dispatchEvent(new Event("room-membership-updated"));
    } catch (promotionErrorResponse) {
      const responseData = promotionErrorResponse?.response?.data;
      const message =
        responseData?.message ||
        promotionErrorResponse.message ||
        "Unable to promote student.";
      setPromoteError(message);
      setRequiresConfirmation(Boolean(responseData?.requiresConfirmation));
    }
  };

  const handleDemote = (member) => {
    setMembersOpen(false);
    setSelectedMember(member);
    setDemoteDialogOpen(true);
  };

  const handleConfirmDemotion = async () => {
    if (!selectedMember) return;

    try {
      await demoteAccount(selectedMember.member_id, roomId);
      setDemoteDialogOpen(false);
      setSelectedMember(null);
      loadMembers();
      window.dispatchEvent(new Event("room-membership-updated"));
    } catch (demotionError) {
      setError(demotionError.message || "Unable to demote officer.");
    }
  };

  const handleKick = (member) => {
    setMembersOpen(false);
    setSelectedMember(member);
    setKickDialogOpen(true);
  };

  const handleConfirmKick = async () => {
    if (!selectedMember || kickingMember) return;

    setKickingMember(true);
    try {
      await kickRoomMember(roomId, selectedMember.member_id);
      setKickDialogOpen(false);
      setSelectedMember(null);
      loadMembers();
      window.dispatchEvent(new Event("room-membership-updated"));
    } catch (kickError) {
      setError(kickError.message || "Unable to kick member from room.");
      setKickDialogOpen(false);
      setMembersOpen(true);
    } finally {
      setKickingMember(false);
    }
  };

  return (
    <>
      <RoomToolsLauncher
        messageCount={messages.length}
        memberCount={members.length}
        onOpenChatFiles={() => {
          setTab(0);
          setChatFilesOpen(true);
        }}
        onOpenMembers={() => {
          loadMembers();
          setMembersOpen(true);
        }}
        onOpenCalendar={() => setCalendarOpen(true)}
        onOpenBudget={() => setBudgetOpen(true)}
        canSubmitBudgetContributions={canSubmitBudgetContributions}
      />

      <RoomBudgetContributionsDialog
        open={budgetOpen}
        onClose={() => setBudgetOpen(false)}
        roomId={roomId}
        memberType={budgetContributorType}
      />

      <CalendarEventsDialog
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        roomId={roomId}
      />

      <RoomChatFilesDialog
        open={chatFilesOpen}
        onClose={() => setChatFilesOpen(false)}
        tab={tab}
        onTabChange={setTab}
        messages={messages}
        mediaItems={sharedMedia}
        files={sharedFiles}
        links={sharedLinks}
        loadingMessages={loadingMessages}
        message={message}
        onMessageChange={setMessage}
        media={chatMedia}
        onMediaChange={handleChatMediaChange}
        onSend={handleSend}
        sending={sending}
        onReact={handleReactToMessage}
        reactingMessageId={reactingMessageId}
        canReact={canReact}
        reactionAvailabilityError={roomLevelError}
        onDelete={handleDeleteMessage}
        deletingMessageId={deletingMessageId}
        error={error}
        onClearError={clearError}
      />

      <StudentPromoteDialog
        open={promoteDialogOpen}
        handleClose={() => {
          setPromoteDialogOpen(false);
          setSelectedMember(null);
          setPromoteError("");
          setPromotePosition("");
          setRequiresConfirmation(false);
        }}
        selectedStudent={selectedMember}
        selectedPosition={promotePosition}
        onPositionChange={setPromotePosition}
        onConfirm={handleConfirmPromotion}
        error={promoteError}
        requiresConfirmation={requiresConfirmation}
        existingOfficers={members.filter(
          (member) => String(member.member_type).toLowerCase() === "officer",
        )}
      />

      <AccountDemote
        open={demoteDialogOpen}
        handleClose={() => {
          setDemoteDialogOpen(false);
          setSelectedMember(null);
        }}
        selectedAccount={selectedMember}
        onConfirm={handleConfirmDemotion}
      />

      <RoomMemberKickDialog
        open={kickDialogOpen}
        handleClose={() => {
          if (kickingMember) return;
          setKickDialogOpen(false);
          setSelectedMember(null);
        }}
        selectedMember={selectedMember}
        onConfirm={handleConfirmKick}
        loading={kickingMember}
      />

      <RoomMembersDialog
        open={membersOpen}
        onClose={() => setMembersOpen(false)}
        members={members}
        loading={loadingMembers}
        error={error}
        onClearError={clearError}
        canManageMembers={canManageMembers}
        onPromote={handlePromote}
        onDemote={handleDemote}
        onKick={handleKick}
      />
    </>
  );
}
