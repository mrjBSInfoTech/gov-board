import { useEffect, useMemo, useState } from "react";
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
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { createAccountApi } from "../../api/accountAPI";

export default function AccountSettings({ role, onProfileUpdated }) {
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    student_number: "",
    email: "",
    college: "",
    course: "",
  });
  const [password, setPassword] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const api = useMemo(() => createAccountApi(role), [role]);

  useEffect(() => {
    let active = true;
    api
      .getAccount()
      .then((data) => {
        if (!active) return;
        setProfile({
          first_name: data.first_name || "",
          last_name: data.last_name || "",
          student_number: data.student_number || "",
          email: data.email || "",
          college: data.college || "",
          course: data.course || "",
        });
      })
      .catch((error) => {
        if (active) {
          setProfileFeedback({ severity: "error", message: error.message });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api]);

  const updateProfile = async (event) => {
    event.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      const updated = await api.updateAccount(profile);
      const nextProfile = { ...profile, ...updated };
      setProfile(nextProfile);
      onProfileUpdated?.(nextProfile);
      setProfileFeedback({
        severity: "success",
        message: "Personal information updated.",
      });
    } catch (error) {
      setProfileFeedback({ severity: "error", message: error.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    if (savingPassword) return;
    if (password.new_password.length < 8) {
      setPasswordFeedback({
        severity: "error",
        message: "New password must be at least 8 characters.",
      });
      return;
    }
    if (password.new_password !== password.confirm_password) {
      setPasswordFeedback({
        severity: "error",
        message: "New passwords do not match.",
      });
      return;
    }
    setSavingPassword(true);
    setPasswordFeedback(null);
    try {
      await api.changePassword(password);
      setPassword({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      setPasswordFeedback({
        severity: "success",
        message: "Password changed successfully.",
      });
    } catch (error) {
      setPasswordFeedback({ severity: "error", message: error.message });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ mb: 2.5 }}
          >
            <PersonOutlineIcon color="primary" />
            <Typography variant="h6">Personal information</Typography>
          </Stack>
          {profileFeedback && (
            <Alert
              severity={profileFeedback.severity}
              sx={{ mb: 2 }}
              aria-live="polite"
            >
              {profileFeedback.message}
            </Alert>
          )}
          <Box component="form" onSubmit={updateProfile}>
            <Stack spacing={2}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="First name"
                  value={profile.first_name}
                  onChange={(event) =>
                    setProfile({ ...profile, first_name: event.target.value })
                  }
                  required
                  disabled={savingProfile}
                />
                <TextField
                  fullWidth
                  label="Last name"
                  value={profile.last_name}
                  onChange={(event) =>
                    setProfile({ ...profile, last_name: event.target.value })
                  }
                  required
                  disabled={savingProfile}
                />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="Student number"
                  value={profile.student_number}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      student_number: event.target.value,
                    })
                  }
                  required
                  disabled={savingProfile}
                />
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={profile.email || ""}
                  onChange={(event) =>
                    setProfile({ ...profile, email: event.target.value })
                  }
                  inputProps={{ maxLength: 255 }}
                  helperText="Used for university, college, and room announcements."
                  disabled={savingProfile}
                />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="College"
                  value={profile.college || ""}
                  disabled
                  helperText="Contact an administrator if your college needs to be changed."
                />
                <TextField
                  fullWidth
                  label="Course"
                  value={profile.course || ""}
                  onChange={(event) =>
                    setProfile({ ...profile, course: event.target.value })
                  }
                  inputProps={{ maxLength: 150 }}
                  disabled={savingProfile}
                />
              </Stack>
              <Box>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={savingProfile}
                  sx={{ minHeight: 44 }}
                >
                  {savingProfile ? "Saving..." : "Save changes"}
                </Button>
              </Box>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ mb: 2.5 }}
          >
            <LockOutlinedIcon color="primary" />
            <Typography variant="h6">Change password</Typography>
          </Stack>
          {passwordFeedback && (
            <Alert
              severity={passwordFeedback.severity}
              sx={{ mb: 2 }}
              aria-live="polite"
            >
              {passwordFeedback.message}
            </Alert>
          )}
          <Box component="form" onSubmit={updatePassword}>
            <Stack spacing={2}>
              <TextField
                fullWidth
                label="Current password"
                type="password"
                value={password.current_password}
                onChange={(event) =>
                  setPassword({
                    ...password,
                    current_password: event.target.value,
                  })
                }
                required
                disabled={savingPassword}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="New password"
                  type="password"
                  helperText="Minimum 8 characters."
                  value={password.new_password}
                  onChange={(event) =>
                    setPassword({
                      ...password,
                      new_password: event.target.value,
                    })
                  }
                  required
                  inputProps={{ minLength: 8 }}
                  disabled={savingPassword}
                />
                <TextField
                  fullWidth
                  label="Confirm new password"
                  type="password"
                  value={password.confirm_password}
                  onChange={(event) =>
                    setPassword({
                      ...password,
                      confirm_password: event.target.value,
                    })
                  }
                  required
                  disabled={savingPassword}
                />
              </Stack>
              <Box>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={
                    savingPassword ||
                    !password.current_password ||
                    !password.new_password ||
                    !password.confirm_password
                  }
                  sx={{ minHeight: 44 }}
                >
                  {savingPassword ? "Updating..." : "Change password"}
                </Button>
              </Box>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
