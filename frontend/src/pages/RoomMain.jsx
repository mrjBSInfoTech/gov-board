import { useCallback, useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Slide,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import RoomCard from "../components/room/RoomCard";
import RoomLeaveDialog from "../components/room/RoomLeaveDialog";
import { fetchMyRooms, requestRoomJoin } from "../api/roomAPI";
import { leaveRoom as leaveOfficerRoom } from "../api/officer/announcementAPI";
import { leaveRoom as leaveStudentRoom } from "../api/student/announcementAPI";

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function RoomMain({ role }) {
  const isOfficer = role === "officer";
  const basePath = `/${role}`;
  const leaveRoom = isOfficer ? leaveOfficerRoom : leaveStudentRoom;
  const [rooms, setRooms] = useState([]);
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const loadRequestId = useRef(0);

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const handleCloseSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbar((current) => ({ ...current, open: false }));
  };

  const selectionStorageKey = isOfficer
    ? "joinedRoom"
    : `studentJoinedRoom:${localStorage.getItem("student_student_id")}`;

  const loadRooms = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    setLoading(true);
    try {
      const currentRooms = await fetchMyRooms();
      if (requestId === loadRequestId.current) {
        setRooms(currentRooms);
      }
    } catch (loadError) {
      if (requestId === loadRequestId.current) {
        showSnackbar(loadError.message || "Unable to load your rooms.", "error");
      }
    } finally {
      if (requestId === loadRequestId.current) setLoading(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    void loadRooms();
    window.addEventListener("room-membership-updated", loadRooms);
    return () => window.removeEventListener("room-membership-updated", loadRooms);
  }, [loadRooms]);

  const handleJoin = async (event) => {
    event.preventDefault();
    if (!roomCode.trim() || joining) return;

    setJoining(true);
    try {
      const result = await requestRoomJoin(roomCode.trim());
      setRoomCode("");
      showSnackbar(result.message || "Join request submitted.", "success");
    } catch (joinError) {
      showSnackbar(joinError.message || "Unable to join this room.", "error");
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!selectedRoom || leaving) return;
    setLeaving(true);
    try {
      await leaveRoom(selectedRoom.room_id);
      const updatedRooms = await fetchMyRooms();
      setRooms(updatedRooms);
      let savedRoomId = null;
      try {
        savedRoomId = JSON.parse(
          localStorage.getItem(selectionStorageKey) || "null",
        )?.room_id;
      } catch (storageError) {
        console.error("Unable to read the saved room selection:", storageError);
      }
      if (
        Number(savedRoomId) === Number(selectedRoom.room_id) ||
        savedRoomId === null ||
        savedRoomId === undefined
      ) {
        const nextRoom = updatedRooms[0];
        if (nextRoom) localStorage.setItem(selectionStorageKey, JSON.stringify(nextRoom));
        else localStorage.removeItem(selectionStorageKey);
      }
      setSelectedRoom(null);
      showSnackbar("Left room successfully.", "success");
      window.dispatchEvent(new Event("room-membership-updated"));
    } catch (leaveError) {
      showSnackbar(leaveError.message || "Unable to leave this room.", "error");
    } finally {
      setLeaving(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Rooms</title>
      </Helmet>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
            Rooms
          </Typography>
          <Typography color="text.secondary">
            Open one of your rooms or request access with a room code.
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleJoin}
          sx={{
            display: "flex",
            gap: 1,
            width: { xs: "100%", sm: "auto" },
          }}
        >
          <TextField
            size="small"
            label="Room code"
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value)}
            disabled={joining}
            inputProps={{ "aria-label": "Room code" }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!roomCode.trim() || joining}
          >
            {joining ? "Requesting..." : "Request to Join"}
          </Button>
        </Box>
      </Stack>

      {loading ? (
        <Box sx={{ minHeight: 220, display: "grid", placeItems: "center" }}>
          <CircularProgress />
        </Box>
      ) : rooms.length === 0 ? (
        <Box
          sx={{
            minHeight: 240,
            display: "grid",
            placeItems: "center",
            textAlign: "center",
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 3,
            p: 3,
          }}
        >
          <Box>
            <MeetingRoomIcon sx={{ fontSize: 48, color: "text.disabled" }} />
            <Typography variant="h6" sx={{ mt: 1 }}>
              No rooms yet
            </Typography>
            <Typography color="text.secondary">
              Enter a room code above to request access to a room.
            </Typography>
          </Box>
        </Box>
      ) : (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <RoomCard
            rooms={rooms}
            basePath={basePath}
            onLeave={(targetRoom) => setSelectedRoom(targetRoom)}
          />
        </Paper>
      )}

      <RoomLeaveDialog
        open={Boolean(selectedRoom)}
        onClose={() => !leaving && setSelectedRoom(null)}
        onConfirm={handleLeave}
        loading={leaving}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%", color: "#fff" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
