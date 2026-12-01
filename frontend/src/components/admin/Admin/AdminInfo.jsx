import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Slide,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import CloseIcon from "@mui/icons-material/Close";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

/**
 * Modal displaying full account details and permissions for an admin user.
 */
function AdminInfo({ open, handleClose, selectedAdmin }) {
  const theme = useTheme();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    setAdmin(selectedAdmin || null);
  }, [selectedAdmin, open]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const detailLabelSx = {
    display: "block",
    color: theme.palette.text.secondary,
    fontSize: 11,
    lineHeight: 1.2,
    mb: 0.35,
  };

  const detailValueSx = {
    color: theme.palette.text.primary,
    fontSize: 12,
    fontWeight: 600,
    lineHeight: 1.35,
  };

  const initials =
    `${admin?.first_name?.[0] || ""}${admin?.last_name?.[0] || ""}`.toUpperCase() ||
    admin?.username?.[0]?.toUpperCase() ||
    "A";

  const isSuper = admin?.position === "Super Admin";
  const accentColor = isSuper
    ? theme.palette.error.main
    : theme.palette.primary.main;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
      keepMounted
      PaperProps={{
        sx: {
          width: "min(100% - 24px, 470px)",
          maxWidth: "470px",
          borderRadius: 3,
          overflow: "hidden",
          backgroundColor: theme.palette.background.paper,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 2.5,
          py: 1.75,
          color: theme.palette.text.primary,
          fontSize: 16,
          fontWeight: 700,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <AdminPanelSettingsOutlinedIcon
          sx={{ color: "#ef3340", fontSize: 20 }}
        />
        Admin Information
        <Button
          aria-label="Close admin information"
          onClick={handleClose}
          sx={{
            minWidth: 28,
            width: 28,
            height: 28,
            ml: "auto",
            p: 0,
            color: theme.palette.text.secondary,
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </Button>
      </DialogTitle>

      <DialogContent sx={{ p: 2.5 }}>
        {admin ? (
          <Box>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                minHeight: 140,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                background: `linear-gradient(135deg, ${alpha(accentColor, 0.14)}, ${alpha(theme.palette.primary.main, 0.05)})`,
                mt: 1.5,
              }}
            >
              <Avatar
                sx={{
                  width: 68,
                  height: 68,
                  bgcolor: accentColor,
                  color: "#fff",
                  fontSize: "1.4rem",
                  fontWeight: 700,
                  boxShadow: `0 6px 18px ${alpha(accentColor, 0.3)}`,
                }}
              >
                {initials}
              </Avatar>
              <Chip
                label={admin.position || "Administrator"}
                size="small"
                sx={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  height: 22,
                  backgroundColor: theme.palette.background.paper,
                  color: isSuper ? theme.palette.error.main : "#1d4ed8",
                  fontSize: 10,
                  fontWeight: 700,
                  boxShadow: "0 1px 4px rgba(15, 23, 42, 0.16)",
                }}
              />
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
                mt: 1.75,
                p: 1.5,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                backgroundColor: theme.palette.background.default,
              }}
            >
              <Box>
                <Typography sx={detailLabelSx}>Name</Typography>
                <Typography sx={detailValueSx}>
                  {admin.first_name || "N/A"} {admin.last_name || ""}
                </Typography>
              </Box>
              <Box>
                <Typography sx={detailLabelSx}>Username</Typography>
                <Typography sx={detailValueSx}>
                  @{admin.username || "N/A"}
                </Typography>
              </Box>
              <Box>
                <Typography sx={detailLabelSx}>Position</Typography>
                <Typography sx={detailValueSx}>
                  {admin.position || "N/A"}
                </Typography>
              </Box>
              <Box>
                <Typography sx={detailLabelSx}>College</Typography>
                <Typography sx={detailValueSx}>
                  {admin.college || "All Colleges"}
                </Typography>
              </Box>
              <Box>
                <Typography sx={detailLabelSx}>Date Created</Typography>
                <Typography sx={detailValueSx}>
                  {formatDate(admin.date_created)}
                </Typography>
              </Box>
              <Box>
                <Typography sx={detailLabelSx}>Student Edits</Typography>
                <Box sx={{ mt: 0.25 }}>
                  {admin.position === "Governor" ? (
                    <Chip
                      label={admin.can_edit_students ? "Allowed" : "Not Allowed"}
                      size="small"
                      sx={{
                        height: 21,
                        color: admin.can_edit_students
                          ? "#fff"
                          : theme.palette.text.secondary,
                        backgroundColor: admin.can_edit_students
                          ? theme.palette.success.main
                          : theme.palette.action.hover,
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    />
                  ) : (
                    <Typography sx={detailValueSx}>
                      {isSuper || admin.position === "College Head"
                        ? "Full Access"
                        : "N/A"}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          sx={{
            ml: "auto",
            backgroundColor: theme.palette.action.hover,
            color: theme.palette.text.primary,
            borderRadius: 1.5,
            px: 2.5,
            textTransform: "none",
            fontWeight: 700,
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AdminInfo;
