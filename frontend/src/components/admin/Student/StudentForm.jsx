import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Slide,
  Stack,
  TextField,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const emptyForm = {
  first_name: "",
  last_name: "",
  student_number: "",
  email: "",
  college: "",
  course: "",
  year: "",
  section: "",
  password: "",
  confirmPassword: "",
};

const toText = (value) => (value == null ? "" : String(value));

export default function StudentForm({
  open,
  handleClose,
  selectedStudent,
  onSubmit,
}) {
  const isEdit = Boolean(selectedStudent);
  const adminCollege = localStorage.getItem("admin_college") || "";
  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";

  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFormData(
      selectedStudent
        ? {
            first_name: toText(selectedStudent.first_name),
            last_name: toText(selectedStudent.last_name),
            student_number: toText(selectedStudent.student_number),
            email: toText(selectedStudent.email),
            college: toText(selectedStudent.college),
            course: toText(selectedStudent.course),
            year: toText(selectedStudent.year),
            section: toText(selectedStudent.section),
            password: "",
            confirmPassword: "",
          }
        : { ...emptyForm, college: adminCollege },
    );
    setError("");
    setShowPassword(false);
    setShowConfirm(false);
  }, [adminCollege, open, selectedStudent]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "year" && value !== "" && !/^[1-5]$/.test(value)) {
      return;
    }

    const updatedValue =
      name === "section"
        ? value.replace(/[^a-z]/gi, "").slice(0, 1).toUpperCase()
        : value;
    setFormData((current) => ({ ...current, [name]: updatedValue }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(
      Object.entries(formData).map(([key, value]) => [key, value.trim()]),
    );
    values.section = values.section.toUpperCase();

    if (
      !values.first_name ||
      !values.last_name ||
      !values.student_number ||
      !values.college ||
      !values.year ||
      !values.section
    ) {
      setError("Please fill all the required fields.");
      return;
    }
    if (!/^[1-5]$/.test(values.year)) {
      setError("Year must be a whole number from 1 to 5.");
      return;
    }
    if (!/^[A-Z]$/.test(values.section)) {
      setError("Section must be a single letter.");
      return;
    }
    if (!isEdit && !values.password) {
      setError("Password is required when creating a student account.");
      return;
    }
    if (values.password || values.confirmPassword) {
      if (values.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (values.password !== values.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const payload = { ...values };
      delete payload.confirmPassword;
      if (!payload.password) delete payload.password;
      await onSubmit(payload);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          (isEdit
            ? "Unable to update student account."
            : "Unable to create student account."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : handleClose}
      TransitionComponent={Transition}
      keepMounted
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          {isEdit ? "Edit Student Account" : "Create Student Account"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                fullWidth
                label="First Name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                disabled={loading}
                required
                inputProps={{ inputMode: "numeric", pattern: "[1-5]" }}
              />
              <TextField
                fullWidth
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                disabled={loading}
                required
                inputProps={{ maxLength: 1 }}
              />
            </Stack>
            <TextField
              label="Student Number"
              name="student_number"
              value={formData.student_number}
              onChange={handleChange}
              disabled={loading}
              required
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              inputProps={{ maxLength: 255 }}
            />
            <TextField
              label="College"
              name="college"
              value={formData.college}
              onChange={handleChange}
              disabled={loading || !isSuperAdmin}
              required
            />
            <TextField
              label="Course"
              name="course"
              value={formData.course}
              onChange={handleChange}
              disabled={loading}
              inputProps={{ maxLength: 150 }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                fullWidth
                label="Year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                disabled={loading}
                required
              />
              <TextField
                fullWidth
                label="Section"
                name="section"
                value={formData.section}
                onChange={handleChange}
                disabled={loading}
                required
              />
            </Stack>
            <TextField
              label={isEdit ? "New Password (optional)" : "Password"}
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required={!isEdit}
              helperText={
                isEdit
                  ? "Leave blank to keep the current password."
                  : "Minimum 6 characters."
              }
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label={isEdit ? "Confirm New Password" : "Confirm Password"}
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              required={!isEdit}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirm((prev) => !prev)}
                      edge="end"
                      size="small"
                    >
                      {showConfirm ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} color="inherit" disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={18} color="inherit" /> : null
            }
          >
            {isEdit ? "Save" : "Create Student"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
