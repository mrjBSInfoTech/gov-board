import { IconButton, MenuItem, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import RoomCardGrid from "../../room/RoomCard";
import { getRoomAudienceLabel } from "../../../utils/roomAudience";

/**
 * Admin room card grid reusing the shared RoomCard layout with admin copy/edit/delete actions.
 */
function RoomCard({ rooms, room = null, onEdit, onDelete, onCopy, copied }) {
  const navigate = useNavigate();

  return (
    <RoomCardGrid
      rooms={rooms}
      room={room}
      actionLabel="Open Room"
      emptyMinHeight={168}
      onOpenRoom={(target) => navigate(`/admin/rooms/${target.room_id}/hub`)}
      getSubtitle={(item) => `Code: ${item.room_number}`}
      getChip={(item, theme) => {
        const isAllColleges = Boolean(item.all_colleges);
        return {
          label: getRoomAudienceLabel(item),
          color: isAllColleges
            ? theme.palette.success.main
            : theme.palette.primary.main,
          backgroundColor: isAllColleges
            ? theme.palette.mode === "dark"
              ? "rgba(34, 197, 94, 0.16)"
              : "#dcfce7"
            : theme.palette.mode === "dark"
              ? "rgba(59, 130, 246, 0.16)"
              : "#eff6ff",
        };
      }}
      getDateText={(item) =>
        item.date_created
          ? new Date(item.date_created).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "—"
      }
      renderSubtitleExtra={(item) => (
        <Tooltip title={copied === item.room_id ? "Copied!" : "Copy"}>
          <IconButton
            size="small"
            aria-label={`Copy room code ${item.room_number}`}
            onClick={(event) => {
              event.stopPropagation();
              onCopy?.(item.room_number, item.room_id);
            }}
            sx={{ p: 0.25 }}
          >
            <ContentCopyIcon
              sx={{ fontSize: 13 }}
              color={copied === item.room_id ? "success" : "inherit"}
            />
          </IconButton>
        </Tooltip>
      )}
      renderMenuItems={(selectedRoom, closeMenu) => [
        <MenuItem
          key="edit"
          onClick={(event) => {
            event.stopPropagation();
            onEdit?.(selectedRoom);
            closeMenu();
          }}
          sx={{ color: "success.main" }}
        >
          <EditIcon sx={{ mr: 1, fontSize: "20px" }} />
          Edit
        </MenuItem>,
        <MenuItem
          key="delete"
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.(selectedRoom);
            closeMenu();
          }}
          sx={{ color: "error.main" }}
        >
          <DeleteIcon sx={{ mr: 1, fontSize: "20px" }} />
          Delete
        </MenuItem>,
      ]}
    />
  );
}

export default RoomCard;
