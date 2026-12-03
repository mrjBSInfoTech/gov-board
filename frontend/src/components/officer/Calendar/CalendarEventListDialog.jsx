import React from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Slide,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const parseDateKey = (value) => {
  const [year, month, day] = String(value || "").split("-").map(Number);
  return new Date(year, month - 1, day);
};

const eventTime = (event) => String(event.start_at).slice(11, 16);
const endTime = (event) =>
  event.end_at ? String(event.end_at).slice(11, 16) : "";
const canManageEvent = (event) =>
  event.can_manage === undefined || Boolean(event.can_manage);
const eventAudience = (event) => {
  if (event.visibility_scope === "global") return "All rooms";
  if (event.visibility_scope === "college") return `${event.college} college`;
  return event.room_name || "This room";
};

export default function CalendarEventListDialog({
  open,
  onClose,
  selectedDate,
  events = [],
  loading = false,
  readOnly = false,
  onEdit,
  onDelete,
  onAddEvent,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {parseDateKey(selectedDate).toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
            <CircularProgress size={28} />
          </Box>
        ) : events.length ? (
          <Stack spacing={1.5}>
            {events.map((event) => (
              <Paper key={event.event_id} variant="outlined" sx={{ p: 1.5 }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>
                      {event.title}
                    </Typography>
                    {event.visibility_scope && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={eventAudience(event)}
                        sx={{ mt: 0.5 }}
                      />
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {eventTime(event)}
                      {event.end_at ? ` - ${endTime(event)}` : ""}
                      {event.reminder_minutes !== null
                        ? ` · Reminder: ${
                            event.reminder_minutes === 0
                              ? "at event time"
                              : `${event.reminder_minutes} minutes before`
                          }`
                        : ""}
                    </Typography>
                    {event.description && (
                      <Typography sx={{ mt: 0.75 }}>
                        {event.description}
                      </Typography>
                    )}
                  </Box>
                  <Stack
                    direction="row"
                    alignSelf={{ xs: "flex-start", sm: "center" }}
                  >
                    {!readOnly && canManageEvent(event) && (
                      <>
                        <IconButton
                          aria-label="Edit event"
                          onClick={() => onEdit?.(event)}
                          sx={{ minWidth: 44, minHeight: 44 }}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          aria-label="Delete event"
                          onClick={() => onDelete?.(event)}
                          sx={{ minWidth: 44, minHeight: 44 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Typography color="text.secondary">
            No events scheduled for this date.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {!readOnly && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              onClose?.();
              onAddEvent?.(selectedDate);
            }}
          >
            Add event
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
