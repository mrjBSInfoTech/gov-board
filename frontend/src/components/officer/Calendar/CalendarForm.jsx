import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Slide,
  Stack,
  TextField,
} from "@mui/material";

// Animation transition
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const REMINDER_OPTIONS = [
  { value: "", label: "No reminder" },
  { value: "0", label: "At event time" },
  { value: "5", label: "5 minutes before" },
  { value: "10", label: "10 minutes before" },
  { value: "15", label: "15 minutes before" },
  { value: "30", label: "30 minutes before" },
  { value: "60", label: "1 hour before" },
  { value: "1440", label: "1 day before" },
];

const emptyForm = (date) => ({
  title: "",
  description: "",
  date,
  startTime: "09:00",
  endTime: "10:00",
  reminder_minutes: "",
});

/**
 * Modal dialog for creating or editing a calendar event.
 */
export default function CalendarForm({
  open,
  onClose,
  editingEvent = null,
  defaultDate,
  minDate,
  saving = false,
  onSubmit,
}) {
  const [form, setForm] = useState(() => emptyForm(defaultDate || minDate || ""));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      setForm({
        title: editingEvent.title || "",
        description: editingEvent.description || "",
        date: String(editingEvent.start_at).slice(0, 10),
        startTime: String(editingEvent.start_at).slice(11, 16),
        endTime: editingEvent.end_at
          ? String(editingEvent.end_at).slice(11, 16)
          : "",
        reminder_minutes:
          editingEvent.reminder_minutes === null ||
          editingEvent.reminder_minutes === undefined
            ? ""
            : String(editingEvent.reminder_minutes),
      });
    } else {
      setForm(emptyForm(defaultDate || minDate || ""));
    }
    setError("");
  }, [defaultDate, editingEvent, minDate, open]);

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
  };

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (saving) return;

    if (minDate && form.date < minDate) {
      setError("Events can only be scheduled for today or a future date.");
      return;
    }

    setError("");
    const payload = {
      title: form.title,
      description: form.description,
      start_at: `${form.date} ${form.startTime}:00`,
      end_at: form.endTime ? `${form.date} ${form.endTime}:00` : "",
      reminder_minutes: form.reminder_minutes,
    };

    try {
      await onSubmit({ date: form.date, payload });
    } catch (submitError) {
      setError(submitError.message || "Unable to save event.");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      TransitionComponent={Transition}
      keepMounted
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {editingEvent ? "Edit event" : "Add event"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Event title"
              value={form.title}
              onChange={updateForm("title")}
              disabled={saving}
              required
              autoFocus
            />
            <TextField
              label="Event details or description"
              value={form.description}
              onChange={updateForm("description")}
              disabled={saving}
              multiline
              minRows={3}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Date"
                type="date"
                value={form.date}
                onChange={updateForm("date")}
                inputProps={{ min: minDate }}
                InputLabelProps={{ shrink: true }}
                disabled={saving}
                required
                fullWidth
              />
              <TextField
                label="Start time"
                type="time"
                value={form.startTime}
                onChange={updateForm("startTime")}
                InputLabelProps={{ shrink: true }}
                disabled={saving}
                required
                fullWidth
              />
              <TextField
                label="End time"
                type="time"
                value={form.endTime}
                onChange={updateForm("endTime")}
                InputLabelProps={{ shrink: true }}
                disabled={saving}
                fullWidth
              />
            </Stack>
            <TextField
              select
              label="Reminder"
              value={form.reminder_minutes}
              onChange={updateForm("reminder_minutes")}
              disabled={saving}
            >
              {REMINDER_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            startIcon={
              saving ? <CircularProgress size={18} color="inherit" /> : null
            }
          >
            {saving
              ? "Saving..."
              : editingEvent
                ? "Save changes"
                : "Create event"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
