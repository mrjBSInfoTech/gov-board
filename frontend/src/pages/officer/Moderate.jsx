import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Slide,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { useTheme } from "@mui/material/styles";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonRemoveAlt1Icon from "@mui/icons-material/PersonRemoveAlt1";
import SearchIcon from "@mui/icons-material/Search";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import StudentCard from "../../components/officer/Student/StudentCard";
import StudentModerate from "../../components/officer/Student/StudentModerate";
import { Navigate } from "react-router-dom";
import { canAccessGovernanceSection } from "../../utils/governanceAccess";
import StudentPromoteDialog from "../../components/admin/Student/StudentPromoteDialog";
import {
  demoteRoomMember,
  fetchRoomModerationMembers,
  kickRoomMember,
  muteRoomMember,
  promoteRoomMember,
  unmuteRoomMember,
} from "../../api/officer/moderateAPI";

const OFFICER_POSITIONS = [
  "Mayor",
  "Vice-Mayor",
  "Secretary",
  "Treasurer",
  "Auditor",
  "P.I.O.",
  "Protocol Officer",
];

const normalizePosition = (position) =>
  String(position || "")
    .trim()
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const getRank = (position) =>
  OFFICER_POSITIONS.findIndex(
    (item) => normalizePosition(item) === normalizePosition(position),
  );

const getActions = (actorPosition, member, actorId) => {
  const actor = normalizePosition(actorPosition);
  const targetPosition = normalizePosition(member.position);
  const targetType = String(member.member_type).toLowerCase();
  const actorRank = getRank(actorPosition);
  const targetRank =
    targetType === "student" ? OFFICER_POSITIONS.length : getRank(member.position);
  const differentMember = Number(member.id) !== Number(actorId);
  const mayorOrVice = actor === "mayor" || actor === "vice-mayor";
  const belowActor = differentMember && targetRank > actorRank;
  const promotionPositions = OFFICER_POSITIONS.filter((position, index) => {
    const isBelowActor = index > actorRank;
    const isPromotion = targetType === "student" || index < targetRank;
    return mayorOrVice && isBelowActor && isPromotion;
  });
  const canProtocolKick =
    actor === "protocol-officer" && differentMember && targetPosition !== "mayor";
  const canProtocolMute =
    actor === "protocol-officer" &&
    differentMember &&
    targetPosition !== "mayor" &&
    targetPosition !== "vice-mayor";
  const canMuteTarget = (mayorOrVice && belowActor) || canProtocolMute;

  return {
    canKick: (mayorOrVice && belowActor) || canProtocolKick,
    canPromote: promotionPositions.length > 0,
    promotionPositions,
    canDemote:
      mayorOrVice && differentMember && targetType === "officer" && belowActor,
    canMute: canMuteTarget && !member.muted_until,
    canUnmute: canMuteTarget && Boolean(member.muted_until),
  };
};

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function Moderate({ roomId, position }) {
  const theme = useTheme();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [promotePosition, setPromotePosition] = useState("");
  const [promoteError, setPromoteError] = useState("");
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [muteDuration, setMuteDuration] = useState(30);
  const [saving, setSaving] = useState(false);
  const actorId = Number(localStorage.getItem("officer_officer_id"));
  const memberRequestId = useRef(0);

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "success":
        return "success.main";
      case "error":
        return "error.main";
      default:
        return "primary.main";
    }
  };

  const loadMembers = useCallback(async () => {
    const requestId = ++memberRequestId.current;
    setLoading(true);
    setErrorMessage("");
    try {
      const roomMembers = await fetchRoomModerationMembers(roomId);
      if (requestId === memberRequestId.current) setMembers(roomMembers);
    } catch (error) {
      if (requestId === memberRequestId.current) {
        setMembers([]);
        setErrorMessage(error.message || "Unable to load room members.");
      }
    } finally {
      if (requestId === memberRequestId.current) setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    setMembers([]);
    setSearchTerm("");
    setSelectedType("All");
    setPendingAction(null);
    setSelectedMember(null);
    setPromotePosition("");
    setPromoteError("");
    setRequiresConfirmation(false);
    void loadMembers();
    return () => {
      memberRequestId.current += 1;
    };
  }, [loadMembers]);

  const memberTypeOptions = useMemo(() => {
    const options = new Set(["Officer", "Student"]);
    members.forEach((member) => {
      if (member.member_type) options.add(member.member_type);
    });
    return ["All", ...Array.from(options)];
  }, [members]);

  const sectionLabel = useMemo(() => {
    const selfMember = members.find((member) => Number(member.id) === actorId);
    const year = selfMember?.year;
    const section =
      selfMember?.section || localStorage.getItem("officer_section") || "";
    if (year && section) return `Year ${year} - Section ${section}`;
    if (section) return `Section ${section}`;
    return "";
  }, [actorId, members]);

  const filteredMembers = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return members.filter((member) => {
      const matchesType =
        selectedType === "All" || member.member_type === selectedType;
      const searchString =
        `${member.first_name} ${member.last_name} ${member.student_number} ${member.position || ""} ${member.section || ""}`.toLowerCase();
      return matchesType && (!keyword || searchString.includes(keyword));
    });
  }, [members, searchTerm, selectedType]);

  const filteredOfficers = useMemo(
    () =>
      filteredMembers.filter(
        (member) => String(member.member_type).toLowerCase() === "officer",
      ),
    [filteredMembers],
  );

  const filteredStudents = useMemo(
    () =>
      filteredMembers.filter(
        (member) => String(member.member_type).toLowerCase() !== "officer",
      ),
    [filteredMembers],
  );

  const showOfficersSection =
    selectedType !== "Student" && filteredOfficers.length > 0;
  const showStudentsSection =
    selectedType !== "Officer" && filteredStudents.length > 0;

  const memberCounts = useMemo(
    () => ({
      total: members.length,
      officers: members.filter((member) => member.member_type === "Officer").length,
      muted: members.filter((member) => Boolean(member.muted_until)).length,
    }),
    [members],
  );

  const renderMemberActions = (member) => {
    const actions = getActions(position, member, actorId);
    if (
      !actions.canPromote &&
      !actions.canDemote &&
      !actions.canMute &&
      !actions.canUnmute &&
      !actions.canKick
    ) {
      return null;
    }
    return (
      <>
        {actions.canPromote && (
          <Tooltip title="Promote">
            <IconButton
              aria-label={`Promote ${member.first_name} ${member.last_name}`}
              sx={{ width: 44, height: 44 }}
              onClick={() => startPromotion(member, actions.promotionPositions)}
            >
              <TrendingUpIcon />
            </IconButton>
          </Tooltip>
        )}
        {actions.canDemote && (
          <Tooltip title="Demote to student">
            <IconButton
              aria-label={`Demote ${member.first_name} ${member.last_name}`}
              sx={{ width: 44, height: 44 }}
              onClick={() => {
                setSelectedMember(member);
                setPendingAction("demote");
              }}
            >
              <PersonRemoveAlt1Icon />
            </IconButton>
          </Tooltip>
        )}
        {actions.canMute && (
          <Tooltip title="Mute">
            <IconButton
              aria-label={`Mute ${member.first_name} ${member.last_name}`}
              sx={{ width: 44, height: 44 }}
              onClick={() => {
                setSelectedMember(member);
                setMuteDuration(30);
                setPendingAction("mute");
              }}
            >
              <VolumeOffIcon />
            </IconButton>
          </Tooltip>
        )}
        {actions.canUnmute && (
          <Tooltip title="Unmute">
            <IconButton
              aria-label={`Unmute ${member.first_name} ${member.last_name}`}
              sx={{ width: 44, height: 44 }}
              onClick={() => {
                setSelectedMember(member);
                setPendingAction("unmute");
              }}
            >
              <VolumeUpIcon />
            </IconButton>
          </Tooltip>
        )}
        {actions.canKick && (
          <Tooltip title="Kick from room">
            <IconButton
              color="error"
              aria-label={`Kick ${member.first_name} ${member.last_name}`}
              sx={{ width: 44, height: 44 }}
              onClick={() => {
                setSelectedMember(member);
                setPendingAction("kick");
              }}
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Tooltip>
        )}
      </>
    );
  };

  const closePromotion = () => {
    setSelectedMember(null);
    setPromotePosition("");
    setPromoteError("");
    setRequiresConfirmation(false);
  };

  const startPromotion = (member, options) => {
    setSelectedMember({ ...member, promotionPositions: options });
    setPromotePosition("");
    setPromoteError("");
    setRequiresConfirmation(false);
  };

  const runPendingAction = async () => {
    if (!pendingAction || !selectedMember) return;
    setSaving(true);
    setErrorMessage("");
    try {
      let result;
      if (pendingAction === "kick") {
        result = await kickRoomMember(roomId, selectedMember.id);
      } else if (pendingAction === "demote") {
        result = await demoteRoomMember(roomId, selectedMember.id);
      } else if (pendingAction === "mute") {
        result = await muteRoomMember(
          roomId,
          selectedMember.id,
          muteDuration,
        );
      } else {
        result = await unmuteRoomMember(roomId, selectedMember.id);
      }
      setPendingAction(null);
      setSelectedMember(null);
      showSnackbar(result.message || "Room member updated.", "success");
      await loadMembers();
    } catch (error) {
      const msg = error.message || "Unable to update room member.";
      setErrorMessage(msg);
      showSnackbar(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const runPromotion = async (confirmReplace = requiresConfirmation) => {
    if (!selectedMember || !promotePosition) return;
    setSaving(true);
    try {
      const result = await promoteRoomMember(
        roomId,
        selectedMember.id,
        promotePosition,
        confirmReplace === true,
      );
      closePromotion();
      showSnackbar(result.message || "Member promoted.", "success");
      await loadMembers();
    } catch (error) {
      const responseData = error?.response?.data;
      setPromoteError(
        responseData?.message || error.message || "Unable to promote member.",
      );
      setRequiresConfirmation(Boolean(responseData?.requiresConfirmation));
    } finally {
      setSaving(false);
    }
  };

  if (!canAccessGovernanceSection(position, "moderate")) {
    return (
      <Navigate
        to={roomId ? `/officer/rooms/${roomId}/hub` : "/officer/rooms/main"}
        replace
      />
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Moderate</title>
      </Helmet>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.5rem", sm: "2rem" },
              mb: 0.75,
            }}
          >
            Moderate
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {sectionLabel
              ? `Manage students and officers in ${sectionLabel} for this room.`
              : "Manage students and officers in your section for this room."}
          </Typography>
        </Box>
      </Box>

      {!loading && !errorMessage && (
        <Typography color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
          Showing {filteredMembers.length} of {members.length} members (
          {memberCounts.officers} officers, {memberCounts.muted} muted).
        </Typography>
      )}

      <Paper
        component="section"
        aria-label="Search and filter room members"
        sx={{
          p: { xs: 1.5, sm: 2 },
          mt: 2.5,
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
        variant="outlined"
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", lg: "center" },
            gap: 1.25,
            width: "100%",
          }}
        >
          <TextField
            variant="outlined"
            placeholder="Search members by name, number, position, or section..."
            size="small"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            inputProps={{ "aria-label": "Search members by name or number" }}
            sx={{
              width: { xs: "100%", lg: 280 },
              maxWidth: { lg: 360 },
              flex: { lg: 1 },
              "& .MuiOutlinedInput-root": {
                color: theme.palette.text.primary,
                backgroundColor: theme.palette.background.default,
                borderRadius: 1.5,
                "& fieldset": { borderColor: theme.palette.divider },
                "&:hover fieldset": {
                  borderColor: theme.palette.text.secondary,
                },
              },
              "& .MuiInputBase-input::placeholder": {
                color: theme.palette.text.secondary,
                opacity: 1,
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

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
              justifyContent: { xs: "stretch", lg: "flex-end" },
              width: { xs: "100%", lg: "auto" },
            }}
          >
            <FormControl
              size="small"
              sx={{
                minWidth: { xs: "100%", sm: 160 },
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <Select
                value={selectedType}
                onChange={(event) => setSelectedType(event.target.value)}
                aria-label="Member type"
                sx={{
                  fontSize: 12,
                  color: theme.palette.text.primary,
                  backgroundColor: theme.palette.background.default,
                  borderRadius: 1.5,
                  ".MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.divider,
                  },
                }}
              >
                {memberTypeOptions.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type === "All" ? "All Members" : type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          mt: 2,
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      >
        {loading ? (
          <Box
            role="status"
            aria-live="polite"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              py: 6,
            }}
          >
            <CircularProgress size={24} />
            <Typography color="text.secondary">Loading room members...</Typography>
          </Box>
        ) : errorMessage && members.length === 0 ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void loadMembers()}
                disabled={loading}
              >
                Retry
              </Button>
            }
          >
            {errorMessage}
          </Alert>
        ) : !showOfficersSection && !showStudentsSection ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <Typography color="text.secondary">
              {members.length
                ? "No members match these filters."
                : "No students or officers found in this room."}
            </Typography>
            {members.length > 0 && (
              <Button
                sx={{ mt: 2, minHeight: 40 }}
                onClick={() => {
                  setSearchTerm("");
                  setSelectedType("All");
                }}
              >
                Clear filters
              </Button>
            )}
          </Box>
        ) : (
          <Box>
            {showOfficersSection && (
              <Box>
                {selectedType === "All" && (
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Officers ({filteredOfficers.length})
                  </Typography>
                )}
                <StudentCard
                  members={filteredOfficers}
                  renderActions={renderMemberActions}
                />
              </Box>
            )}

            {showOfficersSection && showStudentsSection && (
              <Divider sx={{ my: 3 }} />
            )}

            {showStudentsSection && (
              <Box>
                {selectedType === "All" && (
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Students ({filteredStudents.length})
                  </Typography>
                )}
                <StudentCard
                  members={filteredStudents}
                  renderActions={renderMemberActions}
                />
              </Box>
            )}
          </Box>
        )}
      </Paper>

      <StudentPromoteDialog
        open={Boolean(selectedMember?.promotionPositions)}
        handleClose={closePromotion}
        selectedStudent={selectedMember}
        memberLabel="Member"
        selectedPosition={promotePosition}
        onPositionChange={setPromotePosition}
        onConfirm={runPromotion}
        saving={saving}
        error={promoteError}
        requiresConfirmation={requiresConfirmation}
        existingOfficers={members.filter(
          (member) => member.member_type === "Officer",
        )}
        positionOptions={selectedMember?.promotionPositions || []}
      />

      <StudentModerate
        open={Boolean(pendingAction)}
        action={pendingAction}
        member={selectedMember}
        muteDuration={muteDuration}
        onMuteDurationChange={setMuteDuration}
        onClose={() => {
          if (!saving) {
            setPendingAction(null);
            setSelectedMember(null);
          }
        }}
        onConfirm={runPendingAction}
        saving={saving}
      />

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{
            width: "100%",
            backgroundColor: getSeverityColor(snackbarSeverity),
            color: "#fff",
            "& .MuiAlert-icon": {
              color: "#fff",
            },
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
