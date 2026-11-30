import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  fetchAdminProfile,
  updateAdminProfile,
} from "../../api/admin/accountAPI";

export default function Settings() {
  const navigate = useNavigate();
  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const [form, setForm] = useState({
    username: "",
    first_name: "",
    last_name: "",
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    fetchAdminProfile()
      .then((profile) => {
        if (!active) return;
        setForm({
          username: profile.username || "",
          first_name: profile.first_name || "",
          last_name: profile.last_name || "",
        });
      })
      .catch((error) => {
        if (active) setFeedback({ severity: "error", message: error.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (password && password.length < 8) {
      setFeedback({ severity: "error", message: "New password must be at least 8 characters." });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ severity: "error", message: "New passwords do not match." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const result = await updateAdminProfile({
        ...form,
        current_password: currentPassword,
        password,
      });
      localStorage.setItem("admin_username", form.username);
      localStorage.setItem("admin_first_name", form.first_name);
      localStorage.setItem("admin_last_name", form.last_name);
      window.dispatchEvent(new Event("storage"));
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      setFeedback({ severity: "success", message: result.message || "Personal settings updated." });
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
        minHeight: { md: "calc(100vh - 112px)" },
        display: "flex",
        flexDirection: "column",
        justifyContent: { md: "center" },
      }}
    >
      <Helmet titleTemplate="%s - GovBoard">
        <title>Personal Settings</title>
      </Helmet>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 0.5 }}
      >
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          Personal settings
        </Typography>
        {isSuperAdmin && (
          <Button
            variant="outlined"
            onClick={() => navigate("/admin/system-settings")}
            sx={{ minHeight: 44, alignSelf: { xs: "flex-start", sm: "center" } }}
          >
            System settings
          </Button>
        )}
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Update your own admin profile and password.
      </Typography>

      {loading ? (
        <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
              <PersonOutlineIcon color="primary" />
              <Typography variant="h6">Account details</Typography>
            </Stack>
            {feedback && (
              <Alert
                severity={feedback.severity}
                sx={{ mb: 2 }}
                aria-live="polite"
              >
                {feedback.message}
              </Alert>
            )}
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Username"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    label="First name"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    required
                    disabled={saving}
                  />
                  <TextField
                    fullWidth
                    label="Last name"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    required
                    disabled={saving}
                  />
                </Stack>
                <TextField
                  label="New password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  helperText="Leave blank to keep the current password. Minimum 8 characters."
                  disabled={saving}
                />
                <TextField
                  label="Confirm new password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  disabled={saving}
                />
                <TextField
                  label="Current password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                  helperText="Required to confirm any changes."
                  disabled={saving}
                />
                <Box>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || !currentPassword}
                    sx={{ minHeight: 44 }}
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </Box>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
