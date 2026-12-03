import React from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slide,
  Typography,
} from "@mui/material";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const MUTE_OPTIONS = [
  { minutes: 30, label: "30 minutes" },
  { minutes: 60, label: "1 hour" },
  { minutes: 180, label: "3 hours" },
  { minutes: 720, label: "12 hours" },
  { minutes: 1440, label: "24 hours (maximum)" },
];

export default function StudentModerate({
  open,
  action,
  member,
  muteDuration,
  onMuteDurationChange,
  onClose,
  onConfirm,
  saving = false,
}) {
  const memberName =
    `${member?.first_name || ""} ${member?.last_name || ""}`.trim() ||
    "This member";

  const dialogTitle =
    action === "kick"
      ? "Kick member from room?"
      : action === "demote"
        ? "Demote officer?"
        : action === "mute"
          ? "Mute member"
          : "Unmute member?";

  const dialogDescription =
    action === "kick"
      ? `${memberName} will lose access to this room, but their account will remain.`
      : action === "demote"
        ? `${memberName} will become a regular student in this room.`
        : action === "mute"
          ? `${memberName} can still view existing chat and files but cannot send messages or upload files until the mute expires.`
          : `${memberName} will be able to send messages and files again.`;

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose?.()}
      TransitionComponent={Transition}
      keepMounted
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ fontWeight: "bold" }}>{dialogTitle}</DialogTitle>
      <DialogContent dividers>
        <Typography>{dialogDescription}</Typography>
        {action === "mute" && (
          <FormControl fullWidth size="small" sx={{ mt: 2 }}>
            <InputLabel id="room-mute-duration-label">Duration</InputLabel>
            <Select
              labelId="room-mute-duration-label"
              label="Duration"
              value={muteDuration}
              onChange={(event) => onMuteDurationChange?.(event.target.value)}
              disabled={saving}
            >
              {MUTE_OPTIONS.map((option) => (
                <MenuItem key={option.minutes} value={option.minutes}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={saving}
          variant="contained"
          color={action === "kick" ? "error" : "primary"}
        >
          {saving ? <CircularProgress size={18} color="inherit" /> : "Confirm"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
