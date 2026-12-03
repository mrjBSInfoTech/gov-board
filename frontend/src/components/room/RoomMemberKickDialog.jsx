import React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Slide,
  Typography,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function RoomMemberKickDialog({
  open,
  handleClose,
  selectedMember,
  onConfirm,
  loading = false,
}) {
  const memberName =
    `${selectedMember?.first_name || ""} ${selectedMember?.last_name || ""}`.trim() ||
    "this member";

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : handleClose}
      TransitionComponent={Transition}
      keepMounted
      PaperProps={{ sx: { width: "100%", maxWidth: 420, borderRadius: 3 } }}
    >
      <DialogTitle

      >
        Kick Member
      </DialogTitle>

      <DialogContent dividers>
        <Typography>
          Are you sure you want to kick <strong>{memberName}</strong> from this
          room? They will lose access to this room, though their account will
          remain.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          color="inherit"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          color="error"
          variant="contained"
          disabled={loading}
        >
          {loading ? "Kicking..." : "Kick"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
