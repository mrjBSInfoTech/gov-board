import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppProvider } from "@toolpad/core";
import { DashboardLayout as MuiDashboardLayout } from "@toolpad/core";
import {
  Backdrop,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Slide,
  Stack,
  ThemeProvider,
  Typography,
  Avatar,
  CssBaseline,
} from "@mui/material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import { adminDarkTheme } from "../theme/customTheme";
import GovBoard from "../assets/GovBoardLogo.png";
import { logoutUser } from "../api/student/studentAuthenticationAPI";
import { clearAuthData } from "../../utils/auth";
import { recordStudentLogout } from "../api/student/auditLogAPI";
import { fetchMyRooms } from "../api/roomAPI";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function StudentLayout() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [rooms, setRooms] = useState([]);
  const [open, setOpen] = useState(false);
  const roomsRequestId = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loadStudentProfile = () => {
      setFirstName(localStorage.getItem("student_first_name") || "");
      setLastName(localStorage.getItem("student_last_name") || "");
    };

    loadStudentProfile();
    window.addEventListener("storage", loadStudentProfile);
    return () => window.removeEventListener("storage", loadStudentProfile);
  }, []);

  const loadRooms = useCallback(async () => {
    const requestId = ++roomsRequestId.current;
    try {
      const currentRooms = await fetchMyRooms();
      if (requestId === roomsRequestId.current) setRooms(currentRooms);
    } catch (error) {
      if (requestId === roomsRequestId.current) {
        console.error("Unable to load student room navigation:", error);
        setRooms([]);
      }
    }
  }, []);

  useEffect(() => {
    void loadRooms();
    window.addEventListener("room-membership-updated", loadRooms);
    window.addEventListener("storage", loadRooms);
    return () => {
      window.removeEventListener("room-membership-updated", loadRooms);
      window.removeEventListener("storage", loadRooms);
    };
  }, [loadRooms]);

  const handleLogout = async () => {
    try {
      await recordStudentLogout();
    } catch (error) {
      console.error("Unable to record logout:", error);
    }
    logoutUser();
    clearAuthData("student");
    setOpen(false);
    navigate("/student/login", { replace: true });
  };

  const router = {
    pathname: location.pathname.replace(/^\/student/, "") || "/",
    navigate: (path) => {
      navigate(`/student/${path.replace(/^\/+/, "")}`);
    },
  };

  const navigation = [
    { segment: "home", title: "Dashboard", icon: <DashboardIcon /> },
    { segment: "account", title: "Account", icon: <AccountCircleIcon /> },
    {
      segment: "rooms",
      title: "Rooms",
      icon: <MeetingRoomIcon />,
      children: [
        { segment: "main", title: "Main", icon: <DashboardIcon /> },
        ...rooms.map((room) => ({
          segment: String(room.room_id),
          title: room.room_name,
          icon: <FolderSpecialIcon />,
          children: [
            {
              segment: "hub",
              title: "Hub",
              icon: <HomeWorkIcon />,
            },
            {
              segment: "quests",
              title: "Quests",
              icon: <EmojiEventsIcon />,
            },
          ],
        })),
      ],
    },
  ];

  const branding = {
    logo: (
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2.5,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(45, 212, 191, 0.14)",
          border: "1px solid rgba(94, 234, 212, 0.35)",
          overflow: "hidden",
        }}
      >
        <img
          src={GovBoard}
          alt="GovBoard logo"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: "translateY(4%) scale(2.1)",
          }}
        />
      </Box>
    ),
    title: (
      <Typography sx={{ color: "#fff", fontWeight: "bold", fontSize: 23 }}>
        GovBoard
      </Typography>
    ),
    homeUrl: "/student/dashboard",
  };

  const SidebarFooter = ({ mini }) => (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent={mini ? "center" : "space-between"}
      spacing={mini ? 0 : 1.5}
      sx={{
        p: 1.75,
        borderTop: "1px solid rgba(148, 163, 184, 0.2)",
        backgroundColor: "rgba(13, 23, 31, 0.45)",
        color: adminDarkTheme.palette.text.sidebar,
        mt: "auto",
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar
          sx={{
            width: 42,
            height: 42,
            color: "#ffffff",
            border: "2px solid rgba(94, 234, 212, 0.7)",
            backgroundColor: "#344452",
          }}
        >
          {`${firstName[0] || ""}${lastName[0] || ""}`}
        </Avatar>
        {!mini && (
          <Stack>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {`${firstName} ${lastName}`.trim() || "Student"}
            </Typography>
            <Typography variant="caption" sx={{ color: "#a9b9bf" }}>
              Student
            </Typography>
          </Stack>
        )}
      </Stack>

      {!mini && (
        <IconButton
          size="small"
          onClick={() => setOpen(true)}
          aria-label="Log out"
          sx={{
            color: "#a9b9bf",
            border: "1px solid rgba(148, 163, 184, 0.24)",
            borderRadius: 1.5,
          }}
        >
          <ExitToAppIcon fontSize="small" />
        </IconButton>
      )}
    </Stack>
  );

  return (
    <ThemeProvider theme={adminDarkTheme}>
      <CssBaseline />
      <AppProvider
        navigation={navigation}
        router={router}
        branding={branding}
        session={{
          user: {
            name: `${firstName} ${lastName}`.trim() || "Student",
            role: "Student",
          },
        }}
        theme={adminDarkTheme}
        disableCollapsibleSidebar
      >
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          TransitionComponent={Transition}
          keepMounted
          slots={{ backdrop: Backdrop }}
        >
          <DialogTitle sx={{ fontWeight: "bold" }}>Log out</DialogTitle>
          <DialogContent>
            <DialogContentText>Are you sure you want to log out?</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleLogout} variant="contained" color="primary">
              Logout
            </Button>
          </DialogActions>
        </Dialog>

        <MuiDashboardLayout
          slots={{ sidebarFooter: SidebarFooter }}
          sx={{
            backgroundColor: adminDarkTheme.palette.background.default,
            "& .MuiDrawer-paper": {
              backgroundColor: adminDarkTheme.palette.background.sidebar,
              color: adminDarkTheme.palette.text.sidebar,
              borderRight: "1px solid rgba(148, 163, 184, 0.13)",
              borderTop: `3px solid ${adminDarkTheme.palette.primary.light}`,
              boxShadow: "8px 0 30px rgba(3, 10, 15, 0.18)",
            },
            "& .MuiAppBar-root": {
              backgroundColor: adminDarkTheme.palette.background.header,
              borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
              boxShadow: "0 8px 24px rgba(3, 10, 15, 0.16)",
            },
            "& .MuiAppBar-root .MuiIconButton-root": {
              color: "#ffffff",
            },
            "& .MuiAppBar-root .MuiSvgIcon-root": {
              color: "#ffffff",
            },
            "& .MuiDrawer-paper .MuiListItemText-primary": {
              color: "#e5e7eb",
              fontSize: "0.9rem",
              fontWeight: 600,
            },
            "& .MuiDrawer-paper .MuiSvgIcon-root": { color: "#9ca3af" },
            "& .MuiDrawer-paper .Mui-selected .MuiListItemText-primary": {
              color: "#fff",
              fontWeight: 700,
            },
            "& .MuiDrawer-paper .Mui-selected .MuiSvgIcon-root": {
              color: "#fff",
            },
            "& .MuiListItemButton-root:hover": {
              backgroundColor: "rgba(45, 212, 191, 0.12)",
            },
            "& .Mui-selected": {
              backgroundColor: "rgba(45, 212, 191, 0.18) !important",
              borderLeft: "3px solid #2dd4bf",
            },
            "& .MuiListItemButton-root": {
              marginTop: "3px",
              marginBottom: "3px",
              minHeight: 46,
              borderRadius: "0 8px 8px 0",
            },
            "& .MuiToolbar-root": { minHeight: 72 },
          }}
        >
          <Box sx={{ pb: 2.5 }}>
            <Outlet />
          </Box>
        </MuiDashboardLayout>
      </AppProvider>
    </ThemeProvider>
  );
}
