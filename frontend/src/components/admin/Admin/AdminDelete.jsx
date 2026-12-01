import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Slide,
  Typography,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

// Animation transition
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function AdminDelete({ open, handleClose, selectedAdmin, onDelete }) {
  const handleConfirm = () => {
    if (selectedAdmin?.admin_id) {
      onDelete(selectedAdmin.admin_id);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
      keepMounted
      PaperProps={{
        sx: {
          width: "100%",
          maxWidth: 420,
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <WarningAmberIcon color="error" />
        Delete Admin Account
      </DialogTitle>

      <DialogContent dividers>
        <Typography>
          Delete the admin account for{" "}
          <strong>
            {selectedAdmin?.first_name} {selectedAdmin?.last_name}
          </strong>
          ? They will no longer be able to sign in.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleConfirm} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AdminDelete;
