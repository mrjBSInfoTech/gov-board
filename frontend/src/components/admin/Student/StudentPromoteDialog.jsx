import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Slide,
  Stack,
  Typography,
} from "@mui/material";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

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

function StudentPromoteDialog({
  open,
  handleClose,
  selectedStudent,
  selectedPosition,
  onPositionChange,
  onConfirm,
  error,
  requiresConfirmation = false,
  existingOfficers = [],
  positionOptions = POSITION_OPTIONS,
  memberLabel = "Student",
  saving = false,
}) {
  const [confirmReplaceChecked, setConfirmReplaceChecked] = useState(false);

  const selectedId = Number(
    selectedStudent?.member_id ??
      selectedStudent?.student_id ??
      selectedStudent?.id ??
      0,
  );

  const conflictingOfficer = useMemo(() => {
    const position = normalizeText(selectedPosition);
    if (!position) return null;

    const targetYear = normalizeText(selectedStudent?.year);
    const targetSection = normalizeText(selectedStudent?.section);

    return (
      existingOfficers.find((officer) => {
        const officerId = Number(
          officer.member_id ??
            officer.officer_id ??
            officer.student_id ??
            officer.id ??
            0,
        );
        if (selectedId && officerId === selectedId) return false;
        if (normalizeText(officer.position) !== position) return false;

        if (targetYear && targetSection) {
          const officerYear = normalizeText(officer.year);
          const officerSection = normalizeText(officer.section);
          if (officerYear && officerSection) {
            return officerYear === targetYear && officerSection === targetSection;
          }
        }
        return true;
      }) || null
    );
  }, [
    existingOfficers,
    selectedId,
    selectedPosition,
    selectedStudent?.section,
    selectedStudent?.year,
  ]);

  const hasReplacementConflict =
    Boolean(conflictingOfficer) || requiresConfirmation;

  useEffect(() => {
    setConfirmReplaceChecked(false);
  }, [open, selectedPosition, selectedStudent]);

  const holderName = conflictingOfficer
    ? `${conflictingOfficer.first_name || ""} ${conflictingOfficer.last_name || ""}`.trim() ||
      "Another officer"
    : "";

  return (
    <Dialog
      open={open}
      onClose={() => !saving && handleClose()}
      TransitionComponent={Transition}
      keepMounted
      PaperProps={{
        sx: { minWidth: { xs: "90vw", sm: 420 }, borderRadius: 3 },
      }}
    >
      <DialogTitle sx={{ fontWeight: "bold" }}>
        {hasReplacementConflict
          ? "Replace Old Officer"
          : `Promote ${memberLabel}`}
      </DialogTitle>

      <DialogContent dividers sx={{ display: "grid", gap: 2 }}>
        {requiresConfirmation && !conflictingOfficer ? (
          <Typography>
            Are you sure you want to promote{" "}
            <strong>
              {selectedStudent?.first_name} {selectedStudent?.last_name}
            </strong>{" "}
            to <strong>{selectedPosition}</strong>?
          </Typography>
        ) : (
          <>
            <Typography>
              Promote {memberLabel.toLowerCase()}{" "}
              <strong>
                {selectedStudent?.first_name} {selectedStudent?.last_name}
              </strong>{" "}
              to:
            </Typography>

            <FormControl fullWidth>
              <InputLabel id="student-position-label">Position</InputLabel>
              <Select
                labelId="student-position-label"
                value={selectedPosition}
                label="Position"
                onChange={(event) => onPositionChange(event.target.value)}
              >
                {positionOptions.map((position) => (
                  <MenuItem key={position} value={position}>
                    {position}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </>
        )}

        {hasReplacementConflict && (
          <Alert severity="warning">
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {conflictingOfficer
                  ? `${holderName} is already assigned as ${selectedPosition}. Replacing them will demote the old officer to a regular student.`
                  : error ||
                    `There is already a ${selectedPosition} assigned. Replacing them will demote the old officer to a regular student.`}
              </Typography>
              <FormControlLabel
                sx={{ m: 0 }}
                control={
                  <Checkbox
                    checked={confirmReplaceChecked}
                    onChange={(event) =>
                      setConfirmReplaceChecked(event.target.checked)
                    }
                    disabled={saving}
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

        {error && !requiresConfirmation && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          color="inherit"
          variant="outlined"
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          onClick={() => onConfirm(hasReplacementConflict)}
          color={hasReplacementConflict ? "warning" : "success"}
          variant="contained"
          disabled={
            !selectedPosition ||
            saving ||
            (hasReplacementConflict && !confirmReplaceChecked)
          }
        >
          {saving ? (
            <CircularProgress size={20} color="inherit" />
          ) : hasReplacementConflict ? (
            "Replace Old Officer"
          ) : (
            "Confirm Promotion"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default StudentPromoteDialog;
