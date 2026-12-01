import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Slide,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Helmet } from "react-helmet-async";
import {
  createGovernanceAnnouncement,
  deleteGovernanceAnnouncement,
  fetchGovernanceAnnouncements,
  updateGovernanceAnnouncement,
} from "../../api/admin/governanceAnnouncementAPI";
import AnnouncementCard from "../../components/admin/Announcement/AnnouncementCard";
import AnnouncementForm from "../../components/admin/Announcement/AnnouncementForm";
import AnnouncementDelete from "../../components/officer/Announcement/AnnouncementDelete";

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function RoomGovernanceAnnouncement() {
  const isGlobalAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const adminCollege = localStorage.getItem("admin_college");

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [formTarget, setFormTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  const closeSnackbar = (_event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "success":
        return "success.light";
      case "error":
        return "error.light";
      default:
        return "primary.light";
    }
  };

  const loadAnnouncements = useCallback(async () => {
    try {
      setAnnouncements(await fetchGovernanceAnnouncements());
    } catch (loadError) {
      showSnackbar(
        loadError.message || "Unable to load governance announcements.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const handleSaveAnnouncement = async (payload) => {
    setSaving(true);
    try {
      if (formTarget?.announcement_id) {
        await updateGovernanceAnnouncement(formTarget.announcement_id, payload);
        showSnackbar("Announcement updated.", "success");
      } else {
        await createGovernanceAnnouncement(payload);
        showSnackbar("Announcement posted.", "success");
      }
      setFormOpen(false);
      setFormTarget(null);
      await loadAnnouncements();
    } catch (submitError) {
      showSnackbar(
        submitError.message ||
        (formTarget?.announcement_id
          ? "Unable to update announcement."
          : "Unable to post announcement."),
        "error",
      );
      throw submitError;
    } finally {
      setSaving(false);
    }
  };

  const canManageAnnouncement = (announcement) =>
    isGlobalAdmin ||
    (announcement.visibility_scope === "college" &&
      String(announcement.college || "").toLocaleLowerCase() ===
      String(adminCollege || "").toLocaleLowerCase());

  const handleDeleteAnnouncement = async (announcementId) => {
    setDeleting(true);
    try {
      await deleteGovernanceAnnouncement(announcementId);
      setDeleteOpen(false);
      setSelectedAnnouncement(null);
      showSnackbar("Announcement deleted.", "success");
      await loadAnnouncements();
    } catch (deleteError) {
      showSnackbar(
        deleteError.message || "Unable to delete announcement.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Governance Announcement</title>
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
            Announcement
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isGlobalAdmin
              ? "Global announcements appear in rooms set to Every college."
              : `Your announcements are shown to ${adminCollege || "your college"} members in rooms that include that college.`}{" "}
            Room owners control the audience in room settings; anyone with a room
            code can still join.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setFormTarget(null);
            setFormOpen(true);
          }}
        >
          Add Announcement
        </Button>
      </Box>


      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
          Recent announcements
        </Typography>
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 5 }}>
            <CircularProgress />
          </Box>
        ) : announcements.length === 0 ? (
          <Typography color="text.secondary">
            No governance announcements have been posted yet.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {announcements.map((announcement) => {
              const manageable = canManageAnnouncement(announcement);
              return (
                <AnnouncementCard
                  key={announcement.announcement_id}
                  announcement={announcement}
                  actionsDisabled={deleting || saving}
                  onEdit={
                    manageable
                      ? (target) => {
                        setFormTarget(target);
                        setFormOpen(true);
                      }
                      : undefined
                  }
                  onDelete={
                    manageable
                      ? (target) => {
                        setSelectedAnnouncement(target);
                        setDeleteOpen(true);
                      }
                      : undefined
                  }
                />
              );
            })}
          </Stack>
        )}
      </Paper>

      <AnnouncementForm
        open={formOpen}
        onClose={() => {
          if (!saving) {
            setFormOpen(false);
            setFormTarget(null);
          }
        }}
        selectedAnnouncement={formTarget}
        onSubmit={handleSaveAnnouncement}
        loading={saving}
      />

      <AnnouncementDelete
        open={deleteOpen}
        handleClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
            setSelectedAnnouncement(null);
          }
        }}
        selectedAnnouncement={selectedAnnouncement}
        onDelete={handleDeleteAnnouncement}
        loading={deleting}
      />

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{
            width: "100%",
            backgroundColor: getSeverityColor(snackbarSeverity),
            color: "#fff",
            "& .MuiAlert-icon": {
              color: "#fff",
            },
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
