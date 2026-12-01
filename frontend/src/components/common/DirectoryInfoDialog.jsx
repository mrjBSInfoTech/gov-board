import React from "react";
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
import CloseIcon from "@mui/icons-material/Close";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

/**
 * Shared art-match-inspired information modal for Officers and Students.
 */
export default function DirectoryInfoDialog({
  open,
  onClose,
  title,
  icon,
  record,
  badgeLabel,
  accentColor,
  fields = [],
  permissions = [],
}) {
  const theme = useTheme();
  const resolvedAccent = accentColor || theme.palette.primary.main;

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
    wordBreak: "break-word",
  };

  const initials =
    `${record?.first_name?.[0] || ""}${record?.last_name?.[0] || ""}`.toUpperCase() ||
    "S";

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
        {icon}
        {title}
        <Button
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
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
        {record ? (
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
                background: `linear-gradient(135deg, ${alpha(resolvedAccent, 0.14)}, ${alpha(theme.palette.primary.main, 0.05)})`,
                mt: 1.5,
              }}
            >
              <Avatar
                sx={{
                  width: 68,
                  height: 68,
                  bgcolor: resolvedAccent,
                  color: "#fff",
                  fontSize: "1.4rem",
                  fontWeight: 700,
                  boxShadow: `0 6px 18px ${alpha(resolvedAccent, 0.3)}`,
                }}
              >
                {initials}
              </Avatar>
              {badgeLabel && (
                <Chip
                  label={badgeLabel}
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    height: 22,
                    backgroundColor: theme.palette.background.paper,
                    color: resolvedAccent,
                    fontSize: 10,
                    fontWeight: 700,
                    boxShadow: "0 1px 4px rgba(15, 23, 42, 0.16)",
                  }}
                />
              )}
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
              {fields.map((field) => (
                <Box
                  key={field.label}
                  sx={
                    field.fullWidth
                      ? { gridColumn: { xs: "auto", sm: "1 / -1" } }
                      : undefined
                  }
                >
                  <Typography sx={detailLabelSx}>{field.label}</Typography>
                  <Typography sx={detailValueSx}>{field.value || "N/A"}</Typography>
                </Box>
              ))}

              {permissions.length > 0 && (
                <Box sx={{ gridColumn: { xs: "auto", sm: "1 / -1" } }}>
                  <Typography sx={detailLabelSx}>Permissions</Typography>
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.5 }}
                  >
                    {permissions.map(({ label, enabled }) => (
                      <Chip
                        key={label}
                        label={`${label}: ${enabled ? "Yes" : "No"}`}
                        size="small"
                        sx={{
                          height: 21,
                          color: enabled ? "#fff" : theme.palette.text.secondary,
                          backgroundColor: enabled
                            ? theme.palette.success.main
                            : theme.palette.action.hover,
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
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
