import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  IconButton,
  Menu,
  MenuItem,
  Switch,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AdminInfo from "./AdminInfo";

/**
 * Responsive admin card grid matching the art-match AdminCard design.
 */
export default function AdminCard({
  admins = [],
  canEditOrDelete = false,
  canToggleGovernorPermission = false,
  pendingPermissionIds = [],
  onToggleGovernorPermission,
  onEdit,
  onDelete,
}) {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [openInfoDialog, setOpenInfoDialog] = useState(false);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event, admin) => {
    setAnchorEl(event.currentTarget);
    setSelectedAdmin(admin);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleInfoOpen = (admin) => {
    setSelectedAdmin(admin);
    setOpenInfoDialog(true);
  };

  const handleInfoClose = () => {
    setOpenInfoDialog(false);
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
          xl: "repeat(5, minmax(0, 1fr))",
        },
        gap: 2,
        minWidth: 0,
      }}
    >
      {admins.map((admin) => {
        const isSuperAdmin = admin.position === "Super Admin";
        const isPrimaryAdmin = Number(admin.admin_id) === 1;
        const accentColor = isSuperAdmin
          ? theme.palette.error.main
          : theme.palette.primary.main;
        const initials =
          `${admin.first_name?.[0] || ""}${admin.last_name?.[0] || ""}`.toUpperCase() ||
          admin.username?.[0]?.toUpperCase() ||
          "A";
        const chipBg = isSuperAdmin
          ? theme.palette.mode === "dark"
            ? "rgba(239, 68, 68, 0.16)"
            : "#fef2f2"
          : theme.palette.mode === "dark"
            ? "rgba(34, 197, 94, 0.16)"
            : "#dcfce7";

        return (
          <Card
            key={admin.admin_id}
            sx={{
              overflow: "hidden",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              height: "100%",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2.5,
              boxShadow: "none",
              transition: "border-color 0.2s, box-shadow 0.2s",
              "&:hover": {
                borderColor: "text.secondary",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
              },
            }}
          >
            <Box
              sx={{
                width: "100%",
                aspectRatio: "5 / 4",
                position: "relative",
                backgroundColor: theme.palette.background.default,
                backgroundImage: `linear-gradient(135deg, ${alpha(accentColor, 0.14)}, ${alpha(theme.palette.primary.main, 0.04)})`,
                borderBottom: "1px solid",
                borderColor: "divider",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  bgcolor: accentColor,
                  color: "#fff",
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  boxShadow: `0 10px 24px ${alpha(accentColor, 0.28)}`,
                }}
              >
                {initials}
              </Avatar>
              {admin.college && (
                <Chip
                  size="small"
                  label={admin.college}
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    height: 20,
                    fontSize: 10,
                    fontWeight: 700,
                    bgcolor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                />
              )}
            </Box>

            <CardContent
              sx={{
                p: 2,
                "&:last-child": { pb: 2 },
                flex: 1,
                minHeight: 150,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, lineHeight: 1.25 }}
                    noWrap
                  >
                    {admin.first_name} {admin.last_name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", display: "block", mt: 0.25 }}
                    noWrap
                  >
                    @{admin.username}
                  </Typography>
                  <Chip
                    size="small"
                    label={admin.position || "Admin"}
                    sx={{
                      mt: 0.5,
                      height: 18,
                      textTransform: "capitalize",
                      fontSize: 9,
                      fontWeight: 700,
                      borderRadius: 1,
                      color: isSuperAdmin
                        ? theme.palette.error.main
                        : theme.palette.success.main,
                      backgroundColor: chipBg,
                    }}
                  />
                </Box>

                {canEditOrDelete && (
                  <IconButton
                    size="small"
                    aria-label={`Actions for ${admin.first_name} ${admin.last_name}`}
                    onClick={(event) => handleMenuOpen(event, admin)}
                    sx={{
                      ml: "auto",
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>

              {admin.position === "Governor" && (
                <Box
                  sx={{
                    mb: 1.25,
                    px: 1,
                    py: 0.25,
                    borderRadius: 1.5,
                    bgcolor: "action.hover",
                  }}
                >
                  <FormControlLabel
                    sx={{ m: 0, width: "100%", justifyContent: "space-between" }}
                    labelPlacement="start"
                    label={
                      <Typography
                        variant="caption"
                        sx={{ fontSize: 10.5, fontWeight: 600, color: "text.secondary" }}
                      >
                        Student edits
                      </Typography>
                    }
                    control={
                      <Switch
                        size="small"
                        checked={Boolean(admin.can_edit_students)}
                        onChange={(event) =>
                          onToggleGovernorPermission?.(admin, event.target.checked)
                        }
                        disabled={
                          pendingPermissionIds.includes(admin.admin_id) ||
                          !canToggleGovernorPermission
                        }
                        inputProps={{
                          "aria-label": `Allow ${admin.first_name} ${admin.last_name} to edit student details`,
                        }}
                      />
                    }
                  />
                </Box>
              )}

              <Button
                variant="contained"
                size="small"
                fullWidth
                startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
                onClick={() => handleInfoOpen(admin)}
                sx={{
                  mt: "auto",
                  py: 0.55,
                  backgroundColor:
                    theme.palette.mode === "dark" ? "#1e293b" : "#f1f5f9",
                  color: theme.palette.text.primary,
                  border: "1px solid",
                  borderColor: "divider",
                  boxShadow: "none",
                  fontSize: 11,
                  "& .MuiButton-startIcon": { color: theme.palette.error.main },
                  "&:hover": {
                    backgroundColor: theme.palette.action.hover,
                    borderColor: theme.palette.text.secondary,
                    boxShadow: "none",
                  },
                }}
              >
                View Details
              </Button>

              <Menu
                anchorEl={anchorEl}
                open={open && selectedAdmin?.admin_id === admin.admin_id}
                onClose={handleMenuClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
              >
                <MenuItem
                  onClick={() => {
                    onEdit?.(selectedAdmin);
                    handleMenuClose();
                  }}
                  sx={{ color: "success.main" }}
                >
                  <EditIcon sx={{ mr: 1, fontSize: "20px" }} />
                  Edit
                </MenuItem>
                {!isPrimaryAdmin && (
                  <MenuItem
                    onClick={() => {
                      onDelete?.(selectedAdmin);
                      handleMenuClose();
                    }}
                    sx={{ color: "error.main" }}
                  >
                    <DeleteIcon sx={{ mr: 1, fontSize: "20px" }} />
                    Delete
                  </MenuItem>
                )}
              </Menu>
            </CardContent>
          </Card>
        );
      })}

      <AdminInfo
        open={openInfoDialog}
        handleClose={handleInfoClose}
        selectedAdmin={selectedAdmin}
      />
    </Box>
  );
}
