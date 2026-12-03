import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Paper,
  Slide,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { useTheme } from "@mui/material/styles";
import AdminCard from "../../components/admin/Admin/AdminCard";
import AdminDelete from "../../components/admin/Admin/AdminDelete";
import AdminForm from "../../components/admin/Admin/AdminForm";
import {
  addAdminAccount,
  deleteAdminAccount,
  fetchAdminAccounts,
  updateAdminAccount,
  updateGovernorStudentEditPermission,
} from "../../api/admin/accountAPI";

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function Admins() {
  const theme = useTheme();
  const [admins, setAdmins] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pendingPermissionIds, setPendingPermissionIds] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const isCollegeHead =
    localStorage.getItem("admin_position") === "College Head";

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  const closeSnackbar = (event, reason) => {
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

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      setAdmins(await fetchAdminAccounts());
    } catch (error) {
      showSnackbar(error.message || "Unable to load admins.", "error");
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const filteredAdmins = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return admins.filter((admin) =>
      `${admin.first_name} ${admin.last_name} ${admin.username} ${admin.position} ${admin.college || ""}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [admins, searchTerm]);

  const handleSaveAdmin = async (formData) => {
    if (selectedAdmin) {
      await updateAdminAccount(selectedAdmin.admin_id, formData);
      showSnackbar("Admin account updated.", "success");
    } else {
      await addAdminAccount(formData);
      showSnackbar("Admin account created.", "success");
    }
    setFormOpen(false);
    setSelectedAdmin(null);
    await loadAdmins();
  };

  const handleToggleGovernorPermission = async (admin, enabled) => {
    setPendingPermissionIds((current) => [...current, admin.admin_id]);
    try {
      await updateGovernorStudentEditPermission(admin.admin_id, enabled);
      setAdmins((current) =>
        current.map((item) =>
          item.admin_id === admin.admin_id
            ? { ...item, can_edit_students: enabled }
            : item,
        ),
      );
      showSnackbar(
        enabled
          ? "Governor can now edit student details."
          : "Governor student-edit permission revoked.",
        "success",
      );
    } catch (error) {
      showSnackbar(
        error.message || "Unable to update Governor permission.",
        "error",
      );
    } finally {
      setPendingPermissionIds((current) =>
        current.filter((id) => id !== admin.admin_id),
      );
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (!adminId) return;
    try {
      await deleteAdminAccount(adminId);
      setDeleteTarget(null);
      showSnackbar("Admin account deleted.", "success");
      await loadAdmins();
    } catch (error) {
      showSnackbar(error.message || "Unable to delete admin account.", "error");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Admins</title>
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
            Admin Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Admin accounts are responsible for managing student records and overseeing the system.
          </Typography>
        </Box>
        {isSuperAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedAdmin(null);
              setFormOpen(true);
            }}
          >
            Add Admin
          </Button>
        )}
      </Box>

      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {isSuperAdmin
          ? "Manage Governor and College Head accounts across all colleges."
          : isCollegeHead
            ? "View admins in your college and grant or revoke your Governor's student-edit permission."
            : "View admins assigned to your college."}
      </Typography>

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
            placeholder="Search admins by name, username, position, or college..."
            size="small"
            sx={{
              width: { xs: "100%", lg: 360 },
              maxWidth: { lg: 420 },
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
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          mt: 2,
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      >
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : filteredAdmins.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <Typography color="text.secondary">No admins found.</Typography>
          </Box>
        ) : (
          <AdminCard
            admins={filteredAdmins}
            canEditOrDelete={isSuperAdmin}
            canToggleGovernorPermission={isSuperAdmin || isCollegeHead}
            pendingPermissionIds={pendingPermissionIds}
            onToggleGovernorPermission={handleToggleGovernorPermission}
            onEdit={(target) => {
              setSelectedAdmin(target);
              setFormOpen(true);
            }}
            onDelete={(target) => setDeleteTarget(target)}
          />
        )}
      </Paper>

      <AdminForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setSelectedAdmin(null);
        }}
        selectedAdmin={selectedAdmin}
        onSubmit={handleSaveAdmin}
      />

      <AdminDelete
        open={Boolean(deleteTarget)}
        handleClose={() => setDeleteTarget(null)}
        selectedAdmin={deleteTarget}
        onDelete={handleDeleteAdmin}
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
