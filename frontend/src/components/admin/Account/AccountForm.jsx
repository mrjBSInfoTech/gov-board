import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Slide,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { fetchRooms } from "../../../api/admin/roomAPI";
import { getRoomAudienceLabel } from "../../../utils/roomAudience";

const Transition = React.forwardRef(function Transition(props, ref) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
      timeout={500}
      easing={{
        enter: "cubic-bezier(0.4, 0, 0.2, 1)",
        exit: "ease-out",
      }}
    />
  );
});

const emptyForm = {
  first_name: "",
  last_name: "",
  student_number: "",
  email: "",
  college: "",
  course: "",
  position: "",
  room_id: "",
  year: "",
  section: "",
  password: "",
  confirmPassword: "",
  role: "officer",
  can_add: true,
  can_edit: true,
  can_delete: true,
  can_moderate: false,
};

const toBoolean = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true"].includes(String(value).toLowerCase());

const toText = (value) => (value == null ? "" : String(value));

// Preset permissions per role
const ROLE_PERMISSIONS = {
  officer: {
    can_add: true,
    can_edit: true,
    can_delete: true,
    can_moderate: false,
  },
  moderator: {
    can_add: true,
    can_edit: true,
    can_delete: false,
    can_moderate: true,
  },
  viewer: {
    can_add: false,
    can_edit: false,
    can_delete: false,
    can_moderate: false,
  },
};

const POSITION_OPTIONS = [
  "Mayor",
  "Vice-Mayor",
  "Secretary",
  "Treasurer",
  "Auditor",
  "P.I.O.",
  "Protocol Officer",
];

const normalizeText = (value) => String(value ?? "").trim().toLowerCase();

function AccountForm({
  open,
  handleClose,
  selectedAccount,
  existingOfficers = [],
  onSubmit,
}) {
  const isEdit = Boolean(selectedAccount);
  const adminCollege = localStorage.getItem("admin_college") || "";
  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const [formData, setFormData] = useState(emptyForm);
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [confirmReplaceChecked, setConfirmReplaceChecked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const currentAccountId = Number(
    selectedAccount?.officer_id ?? selectedAccount?.student_id ?? 0,
  );

  const conflictingOfficer = useMemo(() => {
    if (isEdit) return null;

    const position = normalizeText(formData.position);
    const year = normalizeText(formData.year);
    const section = normalizeText(formData.section);
    if (!position || !year || !section) return null;

    const college = normalizeText(formData.college);

    return (
      existingOfficers.find((officer) => {
        const officerId = Number(officer.officer_id ?? officer.student_id ?? 0);
        if (currentAccountId && officerId === currentAccountId) return false;
        const sameCollege =
          !college || normalizeText(officer.college) === college;
        return (
          sameCollege &&
          normalizeText(officer.position) === position &&
          normalizeText(officer.year) === year &&
          normalizeText(officer.section) === section
        );
      }) || null
    );
  }, [
    currentAccountId,
    existingOfficers,
    formData.college,
    formData.position,
    formData.section,
    formData.year,
    isEdit,
  ]);

  const hasReplacementConflict =
    !isEdit && (Boolean(conflictingOfficer) || requiresConfirmation);

  const conflictWarningText = useMemo(() => {
    if (conflictingOfficer) {
      const holderName =
        `${conflictingOfficer.first_name || ""} ${conflictingOfficer.last_name || ""}`.trim() ||
        "An existing officer";
      const positionLabel = toText(formData.position).trim();
      return `${holderName} is already assigned as ${positionLabel} for Year ${toText(formData.year).trim()} - Section ${toText(formData.section).trim()}. Replacing them will demote the old officer to a regular student.`;
    }
    return confirmationMessage;
  }, [
    confirmationMessage,
    conflictingOfficer,
    formData.position,
    formData.section,
    formData.year,
  ]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingRooms(true);
    fetchRooms()
      .then((roomList) => {
        if (active) setRooms(Array.isArray(roomList) ? roomList : []);
      })
      .catch(() => {
        if (active) setRooms([]);
      })
      .finally(() => {
        if (active) setLoadingRooms(false);
      });

    if (selectedAccount) {
      setFormData({
        student_number: toText(selectedAccount.student_number),
        email: toText(selectedAccount.email),
        college: toText(selectedAccount.college),
        course: toText(selectedAccount.course),
        position: toText(selectedAccount.position),
        room_id: selectedAccount.room_id ? String(selectedAccount.room_id) : "",
        first_name: toText(selectedAccount.first_name),
        last_name: toText(selectedAccount.last_name),
        year: toText(selectedAccount.year),
        section: toText(selectedAccount.section),
        password: "",
        confirmPassword: "",
        role: selectedAccount.role || "officer",
        can_add: toBoolean(selectedAccount.can_add ?? true),
        can_edit: toBoolean(selectedAccount.can_edit ?? true),
        can_delete: toBoolean(selectedAccount.can_delete ?? true),
        can_moderate: toBoolean(selectedAccount.can_moderate ?? false),
      });
    } else {
      setFormData({ ...emptyForm, college: adminCollege });
    }
    setRequiresConfirmation(false);
    setConfirmationMessage("");
    setConfirmReplaceChecked(false);
    setError("");
    setShowPassword(false);
    setShowConfirm(false);
    return () => {
      active = false;
    };
  }, [adminCollege, open, selectedAccount]);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      if (loading) return;
      if (hasReplacementConflict && !confirmReplaceChecked) return;
      event.preventDefault();
      handleSubmit(hasReplacementConflict);
    }
  };

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    // When role changes → apply preset permissions
    if (name === "role") {
      if (value === "customize") {
        setFormData((prev) => ({ ...prev, role: "customize" }));
      } else {
        const permissions = ROLE_PERMISSIONS[value] || ROLE_PERMISSIONS.officer;
        setFormData((prev) => ({ ...prev, role: value, ...permissions }));
      }
      setError("");
      return;
    }

    if (type === "checkbox") {
      setFormData((prev) => {
        const updated = { ...prev, [name]: checked };
        // Determine matching role based on updated permissions
        let matchedRole = "customize";
        for (const [roleKey, perms] of Object.entries(ROLE_PERMISSIONS)) {
          if (
            perms.can_add === updated.can_add &&
            perms.can_edit === updated.can_edit &&
            perms.can_delete === updated.can_delete &&
            perms.can_moderate === updated.can_moderate
          ) {
            matchedRole = roleKey;
            break;
          }
        }
        updated.role = matchedRole;
        return updated;
      });
      setError("");
      return;
    }

    if (name === "year" && value !== "" && !/^[1-5]$/.test(value)) {
      return;
    }

    const updatedValue =
      name === "section"
        ? value.replace(/[^a-z]/gi, "").slice(0, 1).toUpperCase()
        : value;

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));
    if (["position", "year", "section", "college", "room_id"].includes(name)) {
      setRequiresConfirmation(false);
      setConfirmationMessage("");
      setConfirmReplaceChecked(false);
    }
    setError("");
  };

  const handleSubmit = async (confirmReplace = false) => {
    const studentNumber = toText(formData.student_number).trim();
    const college = toText(formData.college).trim();
    const firstName = toText(formData.first_name).trim();
    const lastName = toText(formData.last_name).trim();
    const position = toText(formData.position).trim();
    const roomId = Number(formData.room_id);
    const year = toText(formData.year).trim();
    const section = toText(formData.section).trim().toUpperCase();
    const password = toText(formData.password).trim();
    const confirmPassword = toText(formData.confirmPassword).trim();

    if (!firstName || !lastName) {
      setError("First name and last name are required.");
      return;
    }
    if (!studentNumber) {
      setError("Student Number is required.");
      return;
    }
    if (!college) {
      setError("College is required.");
      return;
    }
    if (!position) {
      setError("Position is required.");
      return;
    }
    const hasRoomSelection = toText(formData.room_id).trim() !== "";
    if (!isEdit && (!Number.isSafeInteger(roomId) || roomId < 1)) {
      setError("Please select a room for this officer.");
      return;
    }
    if (isEdit && hasRoomSelection && (!Number.isSafeInteger(roomId) || roomId < 1)) {
      setError("Please select a valid room for this officer.");
      return;
    }
    if (!year || !section) {
      setError("Year and section are required.");
      return;
    }
    if (!/^[1-5]$/.test(year)) {
      setError("Year must be a whole number from 1 to 5.");
      return;
    }
    if (!/^[A-Z]$/.test(section)) {
      setError("Section must be a single letter.");
      return;
    }
    if (!isEdit && !password) {
      setError("Password is required when creating an account.");
      return;
    }
    if (password || confirmPassword) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        student_number: studentNumber,
        email: toText(formData.email).trim(),
        college,
        course: toText(formData.course).trim(),
        position,
        room_id: hasRoomSelection ? roomId : null,
        previous_room_id: selectedAccount?.room_id || null,
        first_name: firstName,
        last_name: lastName,
        year,
        section,
        role: formData.role,
        can_add: formData.can_add,
        can_edit: formData.can_edit,
        can_delete: formData.can_delete,
        can_moderate: formData.can_moderate,
        confirmReplace: !isEdit && confirmReplace === true,
      };
      if (password) payload.password = password;

      await onSubmit(payload);
    } catch (submitError) {
      const responseData = submitError.response?.data;
      const errorMsg =
        responseData?.message ||
        submitError.message ||
        "Unable to save officer account.";
      if (!isEdit && responseData?.requiresConfirmation) {
        setRequiresConfirmation(true);
        setConfirmationMessage(errorMsg);
        setConfirmReplaceChecked(false);
        setError("");
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : handleClose}
      TransitionComponent={Transition}
      onKeyDown={handleKeyDown}
      keepMounted
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ fontWeight: "bold" }}>
        {isEdit ? "Edit Officer Account" : "Create Officer Account"}
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {/* Name row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              label="First Name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              disabled={loading}
              required
              size="small"
            />
            <TextField
              label="Last Name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              disabled={loading}
              required
              size="small"
            />
          </Box>

          {/* Student Number */}
          <TextField
            label="Student Number"
            name="student_number"
            value={formData.student_number}
            onChange={handleChange}
            disabled={loading}
            required
            size="small"
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            disabled={loading}
            size="small"
            inputProps={{ maxLength: 255 }}
          />
          <TextField
            label="College"
            name="college"
            value={formData.college}
            onChange={handleChange}
            disabled={loading || !isSuperAdmin}
            required
            size="small"
          />
          <TextField
            label="Course"
            name="course"
            value={formData.course}
            onChange={handleChange}
            disabled={loading}
            size="small"
            inputProps={{ maxLength: 150 }}
          />

          {/* Position */}
          <FormControl fullWidth size="small" required disabled={loading}>
            <InputLabel id="officer-position-label">Position</InputLabel>
            <Select
              labelId="officer-position-label"
              name="position"
              value={formData.position}
              label="Position"
              onChange={handleChange}
            >
              {formData.position && !POSITION_OPTIONS.includes(formData.position) && (
                <MenuItem value={formData.position}>{formData.position}</MenuItem>
              )}
              {POSITION_OPTIONS.map((position) => (
                <MenuItem key={position} value={position}>
                  {position}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Room Assignment */}
          <FormControl
            fullWidth
            size="small"
            required
            disabled={loading || loadingRooms}
          >
            <InputLabel id="officer-room-label">Assigned Room</InputLabel>
            <Select
              labelId="officer-room-label"
              name="room_id"
              value={formData.room_id}
              label="Assigned Room"
              onChange={handleChange}
            >
              {rooms.map((room) => (
                <MenuItem key={room.room_id} value={String(room.room_id)}>
                  {room.room_name} ({getRoomAudienceLabel(room)})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {!loadingRooms && rooms.length === 0 && (
            <Alert severity="warning">
              No rooms are available yet. Create a room before adding an officer.
            </Alert>
          )}

          {/* Year & Section Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              label="Year"
              name="year"
              value={formData.year}
              onChange={handleChange}
              disabled={loading}
              required
              size="small"
              placeholder="e.g. 1"
              inputProps={{ inputMode: "numeric", pattern: "[1-5]" }}
            />
            <TextField
              label="Section"
              name="section"
              value={formData.section}
              onChange={handleChange}
              disabled={loading}
              required
              size="small"
              placeholder="e.g. A"
              inputProps={{ maxLength: 1 }}
            />
          </Box>

          {hasReplacementConflict && (
            <Alert severity="warning">
              <Stack spacing={1}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {conflictWarningText}
                </Typography>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={
                    <Checkbox
                      checked={confirmReplaceChecked}
                      onChange={(event) =>
                        setConfirmReplaceChecked(event.target.checked)
                      }
                      disabled={loading}
                      size="small"
                      color="warning"
                    />
                  }
                  label={
                    <Typography variant="body2">
                      Yes, I want to replace the old officer
                    </Typography>
                  }
                />
              </Stack>
            </Alert>
          )}

          {/* Role */}
          <FormControl fullWidth size="small" disabled={loading}>
            <InputLabel>Role</InputLabel>
            <Select
              name="role"
              value={formData.role}
              label="Role"
              onChange={handleChange}
            >
              <MenuItem value="officer">Officer (Add, Edit, Delete)</MenuItem>
              <MenuItem value="moderator">Moderator (Add, Edit, Moderate)</MenuItem>
              <MenuItem value="viewer">Viewer (Read Only)</MenuItem>
              <MenuItem value="customize">Custom Permissions</MenuItem>
            </Select>
          </FormControl>

          {/* Permissions */}
          <Box
            sx={{
              bgcolor: "action.hover",
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              p: 2,
            }}
          >
            <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
              Permissions
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="can_add"
                    checked={formData.can_add}
                    onChange={handleChange}
                    disabled={loading}
                    size="small"
                  />
                }
                label="Can Add"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="can_edit"
                    checked={formData.can_edit}
                    onChange={handleChange}
                    disabled={loading}
                    size="small"
                  />
                }
                label="Can Edit"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="can_delete"
                    checked={formData.can_delete}
                    onChange={handleChange}
                    disabled={loading}
                    size="small"
                  />
                }
                label="Can Delete"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="can_moderate"
                    checked={formData.can_moderate}
                    onChange={handleChange}
                    disabled={loading}
                    size="small"
                  />
                }
                label="Can Moderate"
              />
            </Box>
          </Box>

          {/* Password */}
          <TextField
            label={
              isEdit ? "New Password (leave blank to keep current)" : "Password"
            }
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            required={!isEdit}
            size="small"
            helperText={
              isEdit
                ? "Optional — leave blank to keep current password."
                : "Minimum 6 characters."
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((p) => !p)}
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
            label="Confirm Password"
            name="confirmPassword"
            type={showConfirm ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={handleChange}
            disabled={loading}
            required={!isEdit}
            size="small"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirm((p) => !p)}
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
        {hasReplacementConflict ? (
          <Button
            onClick={() => handleSubmit(true)}
            variant="contained"
            color="warning"
            disabled={
              loading ||
              !confirmReplaceChecked ||
              (!loadingRooms && rooms.length === 0)
            }
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            Replace Old Officer
          </Button>
        ) : (
          <Button
            onClick={() => handleSubmit(false)}
            variant="contained"
            color="primary"
            disabled={loading || (!isEdit && !loadingRooms && rooms.length === 0)}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {isEdit ? "Update Officer" : "Create Officer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

export default AccountForm;
