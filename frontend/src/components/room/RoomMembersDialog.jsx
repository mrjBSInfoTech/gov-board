import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Select,
  Slide,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PersonIcon from "@mui/icons-material/Person";
import PersonRemoveAlt1Icon from "@mui/icons-material/PersonRemoveAlt1";
import SearchIcon from "@mui/icons-material/Search";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function RoomMembersDialog({
  open,
  onClose,
  members,
  loading,
  error,
  onClearError,
  onPromote,
  onDemote,
  onKick,
  canManageMembers = false,
  canManageMember = () => true,
}) {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedSection, setSelectedSection] = useState("All");

  useEffect(() => {
    if (!open) {
      setSearchTerm("");
      setSelectedRole("all");
      setSelectedSection("All");
    }
  }, [open]);

  const hasAdminMembers = useMemo(
    () => members.some((member) => member.member_type === "admin"),
    [members],
  );

  const sectionOptions = useMemo(() => {
    const sections = Array.from(
      new Set(
        members
          .map((member) => String(member.section || "").trim())
          .filter(Boolean),
      ),
    ).sort((a, b) => a.localeCompare(b));
    return ["All", ...sections];
  }, [members]);

  const filteredMembers = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return members.filter((member) => {
      const matchesRole =
        selectedRole === "all" || member.member_type === selectedRole;
      const matchesSection =
        selectedSection === "All" ||
        String(member.section || "").trim() === selectedSection;
      const searchable =
        `${member.first_name || ""} ${member.last_name || ""} ${member.student_number || ""} ${member.position || ""} ${member.year || ""} ${member.section || ""}`.toLowerCase();
      return (
        matchesRole &&
        matchesSection &&
        (!keyword || searchable.includes(keyword))
      );
    });
  }, [members, searchTerm, selectedRole, selectedSection]);

  const memberGroups = useMemo(
    () =>
      [
        {
          key: "admin",
          label: "Administration",
          members: filteredMembers.filter(
            (member) => member.member_type === "admin",
          ),
        },
        {
          key: "officer",
          label: "Officers",
          members: filteredMembers.filter(
            (member) => member.member_type === "officer",
          ),
        },
        {
          key: "student",
          label: "Students",
          members: filteredMembers.filter(
            (member) => member.member_type === "student",
          ),
        },
      ].filter((group) => group.members.length > 0),
    [filteredMembers],
  );

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedRole !== "all" ||
    selectedSection !== "All";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 700,
        }}
      >
        Room members
        <IconButton onClick={onClose} aria-label="Close room members">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={onClearError}>
            {error}
          </Alert>
        )}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress size={28} />
          </Box>
        ) : members.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 7 }}>
            <PeopleAltIcon
              sx={{ fontSize: 46, color: "text.disabled", mb: 1 }}
            />
            <Typography color="text.secondary">
              No members in this room yet
            </Typography>
            <Typography variant="body2" color="text.disabled">
              People assigned to this room will appear here.
            </Typography>
          </Box>
        ) : (
          <Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ mb: 2.5 }}
            >
              <TextField
                size="small"
                fullWidth
                placeholder="Search by name, position, or section..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                inputProps={{ "aria-label": "Search room members" }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: theme.palette.text.primary,
                    backgroundColor: theme.palette.background.default,
                    borderRadius: 1.5,
                    "& fieldset": { borderColor: theme.palette.divider },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 135 } }}>
                <Select
                  value={selectedRole}
                  onChange={(event) => setSelectedRole(event.target.value)}
                  aria-label="Filter members by role"
                  sx={{
                    fontSize: 13,
                    color: theme.palette.text.primary,
                    backgroundColor: theme.palette.background.default,
                    borderRadius: 1.5,
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: theme.palette.divider,
                    },
                  }}
                >
                  <MenuItem value="all">All Roles</MenuItem>
                  {hasAdminMembers && (
                    <MenuItem value="admin">Administration</MenuItem>
                  )}
                  <MenuItem value="officer">Officers</MenuItem>
                  <MenuItem value="student">Students</MenuItem>
                </Select>
              </FormControl>
              {sectionOptions.length > 1 && (
                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 135 } }}
                >
                  <Select
                    value={selectedSection}
                    onChange={(event) => setSelectedSection(event.target.value)}
                    aria-label="Filter members by section"
                    sx={{
                      fontSize: 13,
                      color: theme.palette.text.primary,
                      backgroundColor: theme.palette.background.default,
                      borderRadius: 1.5,
                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: theme.palette.divider,
                      },
                    }}
                  >
                    {sectionOptions.map((section) => (
                      <MenuItem key={section} value={section}>
                        {section === "All"
                          ? "All Sections"
                          : `Section ${section}`}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Stack>

            {memberGroups.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 5 }}>
                <Typography color="text.secondary">
                  No members match these filters.
                </Typography>
                {hasActiveFilters && (
                  <Button
                    size="small"
                    sx={{ mt: 1.5 }}
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedRole("all");
                      setSelectedSection("All");
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </Box>
            ) : (
              memberGroups.map((group, groupIndex) => (
                <Box
                  key={group.key}
                  sx={{ mb: groupIndex < memberGroups.length - 1 ? 2.5 : 0 }}
                >
                  <Typography
                    variant="overline"
                    sx={{
                      display: "block",
                      color: "text.secondary",
                      fontWeight: 800,
                      letterSpacing: 1.2,
                      mb: 0.5,
                    }}
                  >
                    {group.label} ({group.members.length})
                  </Typography>
                  <Divider sx={{ mb: 0.5 }} />
                  <List disablePadding>
                    {group.members.map((member) => {
                      const initials = `${member.first_name?.[0] || ""}${member.last_name?.[0] || ""}`;
                      const showManageActions =
                        canManageMembers &&
                        member.member_type !== "admin" &&
                        canManageMember(member);
                      return (
                        <ListItem
                          key={`${member.member_type}-${member.member_id}`}
                          disableGutters
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: "primary.main" }}>
                              {initials || <PersonIcon />}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${member.first_name} ${member.last_name}`}
                            secondary={`${member.position || "Member"} - ${member.section ? `Section ${member.section}` : "Room member"}`}
                          />
                          {showManageActions && (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              alignItems="center"
                            >
                              <Tooltip
                                title={
                                  member.member_type === "student"
                                    ? "Promote student"
                                    : "Demote officer"
                                }
                              >
                                <IconButton
                                  color={
                                    member.member_type === "student"
                                      ? "success"
                                      : "warning"
                                  }
                                  aria-label={
                                    member.member_type === "student"
                                      ? `Promote ${member.first_name} ${member.last_name}`
                                      : `Demote ${member.first_name} ${member.last_name}`
                                  }
                                  onClick={() =>
                                    member.member_type === "student"
                                      ? onPromote?.(member)
                                      : onDemote?.(member)
                                  }
                                >
                                  {member.member_type === "student" ? (
                                    <TrendingUpIcon />
                                  ) : (
                                    <PersonRemoveAlt1Icon />
                                  )}
                                </IconButton>
                              </Tooltip>
                              {onKick && (
                                <Tooltip title="Kick from room">
                                  <IconButton
                                    edge="end"
                                    color="error"
                                    aria-label={`Kick ${member.first_name} ${member.last_name}`}
                                    onClick={() => onKick(member)}
                                  >
                                    <DeleteOutlineIcon />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Stack>
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              ))
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
