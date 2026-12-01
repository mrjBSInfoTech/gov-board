import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import LogoutIcon from "@mui/icons-material/Logout";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useNavigate } from "react-router-dom";

/**
 * Shared AdminCard-styled responsive room card grid (without a top image banner).
 * Defaults to student/officer room display and accepts overrides for admin rooms.
 */
export default function RoomCard({
  rooms,
  room: singleRoom = null,
  basePath = "/student",
  onOpenRoom,
  onLeave,
  getSubtitle,
  getChip,
  getDateText,
  renderSubtitleExtra,
  renderMenuItems,
  actionLabel = "Open Hub",
  emptyMinHeight = 160,
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const open = Boolean(anchorEl);

  const roomList = Array.isArray(rooms)
    ? rooms
    : singleRoom
      ? [singleRoom]
      : [];

  const handleOpenRoom = (targetRoom) => {
    if (onOpenRoom) {
      onOpenRoom(targetRoom);
      return;
    }
    navigate(`${basePath}/rooms/${targetRoom.room_id}/hub`);
  };

  const handleMenuOpen = (event, targetRoom) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedRoom(targetRoom);
  };

  const handleMenuClose = (event) => {
    event?.stopPropagation?.();
    setAnchorEl(null);
  };

  const renderCard = (item) => {
    const isOfficer = item.member_type === "officer";
    const defaultChip = {
      label: isOfficer ? item.position || "Officer" : "Student",
      color: isOfficer ? theme.palette.success.main : theme.palette.primary.main,
      backgroundColor: isOfficer
        ? theme.palette.mode === "dark"
          ? "rgba(34, 197, 94, 0.16)"
          : "#dcfce7"
        : theme.palette.mode === "dark"
          ? "rgba(59, 130, 246, 0.16)"
          : "#eff6ff",
    };
    const chip = getChip ? getChip(item, theme) : defaultChip;
    const subtitle = getSubtitle
      ? getSubtitle(item)
      : `${item.college || "College room"} · Code: ${item.room_number}`;
    const dateText = getDateText ? getDateText(item) : "";
    const hasMenu = Boolean(renderMenuItems || onLeave);

    return (
      <Card
        key={item.room_id}
        onClick={() => handleOpenRoom(item)}
        sx={{
          overflow: "hidden",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          cursor: "pointer",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          boxShadow: "none",
          backgroundColor: theme.palette.background.paper,
          transition: "border-color 0.2s, box-shadow 0.2s",
          "&:hover": {
            borderColor: "text.secondary",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
          },
        }}
      >
        <CardContent
          sx={{
            p: 2,
            "&:last-child": { pb: 2 },
            flex: 1,
            minHeight: emptyMinHeight,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, lineHeight: 1.25 }}
                noWrap
              >
                {item.room_name}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mt: 0.25,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", fontWeight: 600 }}
                  noWrap
                >
                  {subtitle}
                </Typography>
                {renderSubtitleExtra?.(item)}
              </Box>

              {chip && (
                <Chip
                  size="small"
                  label={chip.label}
                  sx={{
                    mt: 0.5,
                    maxWidth: "100%",
                    height: 18,
                    fontSize: 9,
                    fontWeight: 700,
                    borderRadius: 1,
                    color: chip.color,
                    backgroundColor: chip.backgroundColor,
                  }}
                />
              )}
            </Box>

            {hasMenu && (
              <IconButton
                size="small"
                aria-label={`Actions for ${item.room_name}`}
                onClick={(event) => handleMenuOpen(event, item)}
                sx={{
                  ml: "auto",
                  "&:hover": {
                    backgroundColor: "action.hover",
                  },
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            )}
          </Box>

          {item.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              title={item.description}
              sx={{
                mb: 1,
                fontSize: 12,
                lineHeight: 1.45,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {item.description}
            </Typography>
          )}

          {dateText && (
            <Typography
              variant="caption"
              color="text.disabled"
              sx={{ mb: 1.25, display: "block" }}
            >
              {dateText}
            </Typography>
          )}

          <Button
            variant="contained"
            size="small"
            fullWidth
            startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
            onClick={(event) => {
              event.stopPropagation();
              handleOpenRoom(item);
            }}
            sx={{
              mt: "auto",
              py: 0.55,
              backgroundColor:
                theme.palette.mode === "dark" ? "#1e293b" : "#f1f5f9",
              color: theme.palette.text.primary,
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "none",
              fontSize: 11,
              "& .MuiButton-startIcon": { color: theme.palette.error.main },
              "&:hover": {
                backgroundColor: theme.palette.action.hover,
                borderColor: theme.palette.text.secondary,
                boxShadow: "none",
              },
            }}
          >
            {actionLabel}
          </Button>

          {hasMenu && (
            <Menu
              anchorEl={anchorEl}
              open={open && selectedRoom?.room_id === item.room_id}
              onClose={handleMenuClose}
              onClick={(event) => event.stopPropagation()}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              {renderMenuItems
                ? renderMenuItems(selectedRoom, handleMenuClose)
                : onLeave && (
                    <MenuItem
                      onClick={(event) => {
                        event.stopPropagation();
                        onLeave(selectedRoom);
                        handleMenuClose();
                      }}
                      sx={{ color: "error.main" }}
                    >
                      <LogoutIcon sx={{ mr: 1, fontSize: "20px" }} />
                      Leave Room
                    </MenuItem>
                  )}
            </Menu>
          )}
        </CardContent>
      </Card>
    );
  };

  if (!Array.isArray(rooms) && singleRoom) {
    return renderCard(singleRoom);
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
          xl: "repeat(5, minmax(0, 1fr))",
        },
        gap: 2,
        minWidth: 0,
      }}
    >
      {roomList.map(renderCard)}
    </Box>
  );
}
