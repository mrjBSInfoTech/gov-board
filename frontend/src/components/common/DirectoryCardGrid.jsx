import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

/**
 * Shared art-match-inspired card grid for Account (officer) and Student directories.
 */
export default function DirectoryCardGrid({
  items = [],
  getKey,
  getAccentColor,
  getSubtitle,
  getChip,
  getTopBadge,
  getSecondaryLine,
  renderFooterActions,
  listAriaLabel,
  canEdit = false,
  canDelete = false,
  onViewDetails,
  onEdit,
  onDelete,
}) {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuItem, setMenuItem] = useState(null);
  const menuOpen = Boolean(anchorEl);
  const showMenu = canEdit || canDelete;

  const handleMenuOpen = (event, item) => {
    setAnchorEl(event.currentTarget);
    setMenuItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box
      role={listAriaLabel ? "list" : undefined}
      aria-label={listAriaLabel}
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
      {items.map((item) => {
        const itemKey = getKey(item);
        const fullName =
          `${item.first_name || ""} ${item.last_name || ""}`.trim() ||
          item.student_number ||
          "Member";
        const initials =
          `${item.first_name?.[0] || ""}${item.last_name?.[0] || ""}`.toUpperCase() ||
          "S";
        const accentColor = getAccentColor?.(item, theme) || theme.palette.primary.main;
        const subtitle = getSubtitle?.(item) || item.student_number || "No student number";
        const chip = getChip?.(item, theme);
        const topBadge = getTopBadge ? getTopBadge(item, theme) : null;
        const secondaryLine = getSecondaryLine?.(item);
        const footerActions = renderFooterActions?.(item);

        return (
          <Card
            key={itemKey}
            role={listAriaLabel ? "listitem" : undefined}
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
              backgroundColor: theme.palette.background.paper,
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
              {topBadge ? (
                <Chip
                  size="small"
                  icon={topBadge.icon}
                  label={topBadge.label}
                  title={topBadge.title}
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    height: 22,
                    fontSize: 10,
                    fontWeight: 700,
                    bgcolor: topBadge.backgroundColor || theme.palette.background.paper,
                    color: topBadge.color || theme.palette.text.primary,
                    border: "1px solid",
                    borderColor: topBadge.borderColor || "divider",
                    "& .MuiChip-icon": {
                      fontSize: 13,
                      color: topBadge.color || "inherit",
                      ml: 0.5,
                    },
                  }}
                />
              ) : (
                item.college && (
                  <Chip
                    size="small"
                    label={item.college}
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
                )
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
                    {fullName}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      display: "block",
                      mt: 0.25,
                      fontSize: 11,
                    }}
                    noWrap
                  >
                    {subtitle}
                  </Typography>
                  {chip && (
                    <Chip
                      size="small"
                      label={chip.label}
                      sx={{
                        mt: 0.5,
                        height: 18,
                        fontSize: 9,
                        fontWeight: 700,
                        borderRadius: 1,
                        color: chip.color,
                        backgroundColor: chip.backgroundColor,
                      }}
                    />
                  )}
                </Box>

                {showMenu && (
                  <IconButton
                    size="small"
                    aria-label={`Actions for ${fullName}`}
                    onClick={(event) => handleMenuOpen(event, item)}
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

              {secondaryLine && (
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", mb: 1.25, display: "block" }}
                  noWrap
                  title={secondaryLine}
                >
                  {secondaryLine}
                </Typography>
              )}

              <Button
                variant="contained"
                size="small"
                fullWidth
                startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
                onClick={() => onViewDetails?.(item)}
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

              {footerActions && (
                <>
                  <Divider sx={{ my: 1.25 }} />
                  <Box
                    role="group"
                    aria-label={`Moderation actions for ${fullName}`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      flexWrap: "wrap",
                      gap: 0.5,
                    }}
                  >
                    {footerActions}
                  </Box>
                </>
              )}

              {showMenu && (
                <Menu
                  anchorEl={anchorEl}
                  open={menuOpen && menuItem && getKey(menuItem) === itemKey}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  {canEdit && (
                    <MenuItem
                      onClick={() => {
                        onEdit?.(menuItem);
                        handleMenuClose();
                      }}
                      sx={{ color: "success.main" }}
                    >
                      <EditIcon sx={{ mr: 1, fontSize: 20 }} />
                      Edit
                    </MenuItem>
                  )}
                  {canDelete && (
                    <MenuItem
                      onClick={() => {
                        onDelete?.(menuItem);
                        handleMenuClose();
                      }}
                      sx={{ color: "error.main" }}
                    >
                      <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
                      Delete
                    </MenuItem>
                  )}
                </Menu>
              )}
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}
