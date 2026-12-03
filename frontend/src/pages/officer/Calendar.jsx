import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import {
  createCalendarEvent,
  deleteCalendarEvent,
  fetchCalendarEvents,
  updateCalendarEvent,
} from "../../api/officer/calendarAPI";
import CalendarForm from "../../components/officer/Calendar/CalendarForm";

const OFFICER_CALENDAR_API = {
  createCalendarEvent,
  deleteCalendarEvent,
  fetchCalendarEvents,
  updateCalendarEvent,
};
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Date(2020, index, 1).toLocaleString("en-US", { month: "long" }),
);

const pad = (value) => String(value).padStart(2, "0");
const toDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDateKey = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const eventDateKey = (event) => String(event.start_at).slice(0, 10);
const eventTime = (event) => String(event.start_at).slice(11, 16);
const endTime = (event) => (event.end_at ? String(event.end_at).slice(11, 16) : "");
const canManageEvent = (event) =>
  event.can_manage === undefined || Boolean(event.can_manage);
const eventAudience = (event) => {
  if (event.visibility_scope === "global") return "All rooms";
  if (event.visibility_scope === "college") return `${event.college} college`;
  return event.room_name || "This room";
};

function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();
  return Array.from({ length: 42 }, (_, index) => {
    const offset = index - firstDay + 1;
    if (offset < 1) {
      const date = new Date(year, month - 1, previousMonthDays + offset);
      return { date, currentMonth: false };
    }
    if (offset > daysInMonth) {
      const date = new Date(year, month + 1, offset - daysInMonth);
      return { date, currentMonth: false };
    }
    return { date: new Date(year, month, offset), currentMonth: true };
  });
}

export default function Calendar({
  roomId: scopedRoomId,
  eventApi = OFFICER_CALENDAR_API,
  title = "Event Scheduler",
  description = "Plan events, assignments, reminders, and important dates.",
  scopeDescription = "",
  readOnly = false,
}) {
  const theme = useTheme();
  const {
    createCalendarEvent: createEvent,
    deleteCalendarEvent: deleteEvent,
    fetchCalendarEvents: fetchEvents,
    updateCalendarEvent: updateEvent,
  } = eventApi;
  const todayKey = toDateKey(new Date());
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formDefaultDate, setFormDefaultDate] = useState(todayKey);
  const [eventListOpen, setEventListOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setEvents(await fetchEvents(scopedRoomId));
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [fetchEvents, scopedRoomId]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const calendarDays = useMemo(
    () => getCalendarDays(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate],
  );

  const eventsByDate = useMemo(() => {
    const grouped = {};
    events.forEach((event) => {
      const key = eventDateKey(event);
      grouped[key] = grouped[key] ? [...grouped[key], event] : [event];
    });
    return grouped;
  }, [events]);

  const filteredEvents = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return events;
    return events.filter((event) =>
      `${event.title} ${event.description || ""} ${eventDateKey(event)}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [events, searchTerm]);

  const selectedEvents = (eventsByDate[selectedDate] || []).filter((event) =>
    filteredEvents.includes(event),
  );

  const moveMonth = (amount) =>
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + amount, 1));

  const openCreateDialog = (dateKey = selectedDate) => {
    setEditingEvent(null);
    setFormDefaultDate(dateKey);
    setDialogOpen(true);
  };

  const openEventList = (dateKey) => {
    setSelectedDate(dateKey);
    setEventListOpen(true);
  };

  const openEditDialog = (event) => {
    setEventListOpen(false);
    setEditingEvent(event);
    setFormDefaultDate(eventDateKey(event));
    setDialogOpen(true);
  };

  const handleDateSearch = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const date = parseDateKey(value);
    setSelectedDate(value);
    setViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  const handleSubmit = async ({ date: eventDate, payload }) => {
    setSaving(true);
    setErrorMessage("");
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.event_id, payload, scopedRoomId);
      } else {
        await createEvent(payload, scopedRoomId);
      }
      setDialogOpen(false);
      setSelectedDate(eventDate);
      const parsedDate = parseDateKey(eventDate);
      setViewDate(new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1));
      await loadEvents();
    } catch (error) {
      setErrorMessage(error.message);
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}"?`)) return;
    try {
      setErrorMessage("");
      await deleteEvent(event.event_id, scopedRoomId);
      await loadEvents();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>{title}</title>
      </Helmet>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, fontSize: { xs: "1.5rem", sm: "2rem" }, mb: 0.75 }}
          >
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {description}
          </Typography>
          {scopeDescription && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {scopeDescription}
            </Typography>
          )}
        </Box>
        {!readOnly && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => openCreateDialog()}
          >
            Add Event
          </Button>
        )}
      </Box>

      <Typography
        color="text.secondary"
        sx={{ mb: scopeDescription ? 0.5 : 2 }}
      >

      </Typography>


      {errorMessage && (
        <Alert severity="error" onClose={() => setErrorMessage("")} sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Paper
        sx={{
          p: { xs: 1.5, sm: 2 },
          mt: 2.5,
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
        variant="outlined"
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", lg: "center" },
            gap: 1.25,
            width: "100%",
          }}
        >
          <TextField
            variant="outlined"
            placeholder="Search title or date..."
            size="small"
            sx={{
              width: { xs: "100%", lg: 280 },
              maxWidth: { lg: 300 },
              flex: { lg: 1 },
              "& .MuiOutlinedInput-root": {
                color: theme.palette.text.primary,
                backgroundColor: theme.palette.background.default,
                borderRadius: 1.5,
                "& fieldset": { borderColor: theme.palette.divider },
                "&:hover fieldset": {
                  borderColor: theme.palette.text.secondary,
                },
              },
              "& .MuiInputBase-input::placeholder": {
                color: theme.palette.text.secondary,
                opacity: 1,
              },
            }}
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
              justifyContent: { xs: "stretch", lg: "flex-end" },
              width: { xs: "100%", lg: "auto" },
            }}
          >
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={dayjs(selectedDate)}
                onChange={(newDate) => {
                  if (newDate && newDate.isValid()) {
                    handleDateSearch(newDate.format("YYYY-MM-DD"));
                  }
                }}
                enableAccessibleFieldDOMStructure={false}
                slots={{ textField: TextField }}
                slotProps={{
                  textField: {
                    size: "small",
                    placeholder: "Select Date",
                    sx: {
                      width: { xs: "100%", sm: 180 },
                      minWidth: { xs: "100%", sm: 180 },
                      "& .MuiOutlinedInput-root": {
                        fontSize: 13,
                        color: theme.palette.text.primary,
                        backgroundColor: theme.palette.background.default,
                        borderRadius: 1.5,
                        "& fieldset": { borderColor: theme.palette.divider },
                        "&:hover fieldset": {
                          borderColor: theme.palette.text.secondary,
                        },
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <IconButton
                size="small"
                aria-label="Previous month"
                onClick={() => moveMonth(-1)}
                sx={{
                  border: "1px solid",
                  borderColor: theme.palette.divider,
                  backgroundColor: theme.palette.background.default,
                  borderRadius: 1.5,
                }}
              >
                <ChevronLeftIcon fontSize="small" />
              </IconButton>

              <FormControl
                size="small"
                sx={{
                  minWidth: { xs: 0, sm: 135 },
                  flex: { xs: 1, sm: "none" },
                }}
              >
                <Select
                  value={viewDate.getMonth()}
                  onChange={(event) =>
                    setViewDate(
                      new Date(
                        viewDate.getFullYear(),
                        Number(event.target.value),
                        1,
                      ),
                    )
                  }
                  sx={{
                    fontSize: 12,
                    color: theme.palette.text.primary,
                    backgroundColor: theme.palette.background.default,
                    borderRadius: 1.5,
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: theme.palette.divider,
                    },
                  }}
                >
                  {MONTHS.map((month, index) => (
                    <MenuItem key={month} value={index}>
                      {month}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                size="small"
                sx={{
                  minWidth: { xs: 0, sm: 95 },
                  width: { xs: 95, sm: 95 },
                }}
              >
                <Select
                  value={viewDate.getFullYear()}
                  onChange={(event) =>
                    setViewDate(
                      new Date(
                        Number(event.target.value),
                        viewDate.getMonth(),
                        1,
                      ),
                    )
                  }
                  sx={{
                    fontSize: 12,
                    color: theme.palette.text.primary,
                    backgroundColor: theme.palette.background.default,
                    borderRadius: 1.5,
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: theme.palette.divider,
                    },
                  }}
                >
                  {Array.from(
                    { length: 21 },
                    (_, index) => viewDate.getFullYear() - 10 + index,
                  ).map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <IconButton
                size="small"
                aria-label="Next month"
                onClick={() => moveMonth(1)}
                sx={{
                  border: "1px solid",
                  borderColor: theme.palette.divider,
                  backgroundColor: theme.palette.background.default,
                  borderRadius: 1.5,
                }}
              >
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          mt: 2,
          p: { xs: 1.5, sm: 3 },
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      >

        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 0.75 }}>
          {WEEKDAYS.map((day) => (
            <Typography key={day} variant="caption" sx={{ textAlign: "center", fontWeight: 700, py: 1 }}>
              {day}
            </Typography>
          ))}
          {calendarDays.map(({ date, currentMonth }) => {
            const dateKey = toDateKey(date);
            const dayEvents = (eventsByDate[dateKey] || []).filter((event) =>
              filteredEvents.includes(event),
            );
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === todayKey;
            return (
              <Box
                key={dateKey}
                component="button"
                type="button"
                onClick={() => {
                  openEventList(dateKey);
                  if (!currentMonth) {
                    setViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
                  }
                }}
                sx={{
                  minHeight: { xs: 72, sm: 108 },
                  p: 1,
                  textAlign: "left",
                  cursor: "pointer",
                  border: "1px solid",
                  borderColor: isSelected ? "primary.main" : "divider",
                  borderRadius: 2,
                  backgroundColor: isSelected ? "action.selected" : "background.paper",
                  opacity: currentMonth ? 1 : 0.45,
                  "&:hover": { backgroundColor: "action.hover" },
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    display: "inline-flex",
                    width: 28,
                    height: 28,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    fontWeight: isToday || isSelected ? 800 : 500,
                    color: isToday ? "primary.contrastText" : "text.primary",
                    backgroundColor: isToday ? "primary.main" : "transparent",
                    "&:hover": { backgroundColor: "primary.light", color: "primary.contrastText" },
                  }}
                >
                  {date.getDate()}
                </Typography>
                <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                  {dayEvents.slice(0, 2).map((event) => (
                    <Typography
                      key={event.event_id}
                      component="span"
                      sx={{
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontSize: { xs: 10, sm: 12 },
                        backgroundColor: "primary.main",
                        color: "primary.contrastText",
                      }}
                    >
                      {event.title}
                    </Typography>
                  ))}
                  {dayEvents.length > 2 && (
                    <Typography variant="caption" color="text.secondary">
                      +{dayEvents.length - 2} more
                    </Typography>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Box>
      </Paper>

      <Dialog
        open={eventListOpen}
        onClose={() => setEventListOpen(false)}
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
          ) : selectedEvents.length ? (
            <Stack spacing={1.5}>
              {selectedEvents.map((event) => (
                <Paper key={event.event_id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{event.title}</Typography>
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
                          ? ` · Reminder: ${event.reminder_minutes === 0
                            ? "at event time"
                            : `${event.reminder_minutes} minutes before`
                          }`
                          : ""}
                      </Typography>
                      {event.description && (
                        <Typography sx={{ mt: 0.75 }}>{event.description}</Typography>
                      )}
                    </Box>
                    <Stack direction="row" alignSelf={{ xs: "flex-start", sm: "center" }}>
                      {!readOnly && canManageEvent(event) && (
                        <>
                          <IconButton
                            aria-label="Edit event"
                            onClick={() => openEditDialog(event)}
                            sx={{ minWidth: 44, minHeight: 44 }}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            aria-label="Delete event"
                            onClick={() => handleDelete(event)}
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
            <Typography color="text.secondary">No events scheduled for this date.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEventListOpen(false)}>Close</Button>
          {!readOnly && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEventListOpen(false);
                openCreateDialog(selectedDate);
              }}
            >
              Add event
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {!readOnly && (
        <CalendarForm
          open={dialogOpen}
          onClose={() => !saving && setDialogOpen(false)}
          editingEvent={editingEvent}
          defaultDate={formDefaultDate}
          minDate={todayKey}
          saving={saving}
          onSubmit={handleSubmit}
        />
      )}
    </Box>
  );
}
