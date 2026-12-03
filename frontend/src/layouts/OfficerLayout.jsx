import * as React from "react";
import { useState, useEffect, useCallback, useRef } from "react";
import { AppProvider } from "@toolpad/core";
import Backdrop from "@mui/material/Backdrop";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import {
  DashboardLayout as MuiDashboardLayout,
  DashboardSidebarPageItem,
} from "@toolpad/core";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Slide from "@mui/material/Slide";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { Stack, Avatar, Typography, IconButton } from "@mui/material";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { adminDarkTheme } from "../theme/customTheme";
import GovBoard from "../assets/GovBoardLogo.png";
import { clearAuthData } from "../../utils/auth";
import { recordOfficerLogout } from "../api/officer/auditLogAPI";
import { fetchMyRooms } from "../api/roomAPI";
import {
  GOVERNANCE_SECTIONS,
  getGovernanceAccess,
} from "../utils/governanceAccess";

// Icons
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import GavelIcon from "@mui/icons-material/Gavel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import EventNoteIcon from "@mui/icons-material/EventNote";
import CampaignIcon from "@mui/icons-material/Campaign";
import HistoryIcon from "@mui/icons-material/History";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

const Transition = React.forwardRef(function Transition(props, ref) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
      timeout={500}
      easing={{
        enter: "cubic-bezier(0.4, 0, 0.2, 1)",
        exit: "ease-out",
      }}
    />
  );
});

function CollapsibleNavigationItem({ item }) {
  const storageKey = `officer-sidebar-expanded:${item.segment}`;
  const [expanded, setExpanded] = useState(() => localStorage.getItem(storageKey) === "true");

  const toggleExpanded = () => {
    setExpanded((current) => {
      const next = !current;
      localStorage.setItem(storageKey, String(next));
      return next;
    });
  };

  if (!item.children) {
    return <DashboardSidebarPageItem item={item} />;
  }

  return (
    <DashboardSidebarPageItem
      item={item}
      expanded={expanded}
      onClick={toggleExpanded}
    />
  );
}

export default function OfficerLayout() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [rooms, setRooms] = useState([]);
  const roomsRequestId = useRef(0);

  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  useEffect(() => {
    const loadOfficerProfile = () => {
      const storedFirstName = localStorage.getItem("officer_first_name");
      const storedLastName = localStorage.getItem("officer_last_name");

      setFirstName(storedFirstName || "");
      setLastName(storedLastName || "");
    };

    loadOfficerProfile();
    window.addEventListener("officer-profile-updated", loadOfficerProfile);
    window.addEventListener("storage", loadOfficerProfile);

    return () => {
      window.removeEventListener("officer-profile-updated", loadOfficerProfile);
      window.removeEventListener("storage", loadOfficerProfile);
    };
  }, []);

  const loadRooms = useCallback(async () => {
    const requestId = ++roomsRequestId.current;
    try {
      const currentRooms = await fetchMyRooms();
      if (requestId === roomsRequestId.current) setRooms(currentRooms);
    } catch (error) {
      if (requestId === roomsRequestId.current) {
        console.error("Unable to load officer room navigation:", error);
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

  const router = {
    pathname: location.pathname.replace(/^\/officer/, "") || "/",
    navigate: (path) => {
      navigate(`/officer/${path.replace(/^\/+/, "")}`);
    },
  };

  const handleLogout = async () => {
    setOpen(false);
    try {
      await recordOfficerLogout();
    } catch (error) {
      console.error("Unable to record officer logout:", error);
    }
    clearAuthData("officer");

    setTimeout(() => {
      navigate("/student/login", { replace: true });
      window.history.pushState(null, null, window.location.href);
      window.onpopstate = function () {
        window.history.pushState(null, null, window.location.href);
      };
    }, 150);
  };

  const governanceIcons = {
    audit: <HistoryIcon />,
    budget: <AccountBalanceIcon />,
    funds: <AttachMoneyIcon />,
    "event-handlers": <EventNoteIcon />,
    announcement: <CampaignIcon />,
    moderate: <GavelIcon />,
    reports: <AssessmentIcon />,
  };
  const roomNavigation = rooms.map((room) => {
    const governanceAccess =
      room.member_type === "officer" ? getGovernanceAccess(room.position) : [];
    const governanceChildren = GOVERNANCE_SECTIONS.filter(({ key }) =>
      governanceAccess.includes(key),
    ).map(({ key, title }) => ({
      segment: key,
      title,
      icon: governanceIcons[key],
    }));

    return {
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
        ...(governanceChildren.length
          ? [
              {
                segment: "governance",
                title: "Governance",
                icon: <AccountBalanceIcon />,
                children: governanceChildren,
              },
            ]
          : []),
      ],
    };
  });

  const navigation = [
    { segment: "dashboard", title: "Dashboard", icon: <DashboardIcon /> },
    { segment: "account", title: "Account", icon: <AccountCircleIcon /> },
    {
      segment: "rooms",
      title: "Rooms",
      icon: <MeetingRoomIcon />,
      children: [
        {
          segment: "main",
          title: "Main",
          icon: <DashboardIcon />,
        },
        ...roomNavigation,
      ],
    },
  ];

  const activeRoomId = location.pathname.match(/^\/officer\/rooms\/(\d+)\//)?.[1];
  const activeRoom = rooms.find(
    (room) => Number(room.room_id) === Number(activeRoomId),
  );
  const displayedPosition = activeRoom
    ? activeRoom.member_type === "officer"
      ? activeRoom.position || "Officer"
      : "Student"
    : "Officer";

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
          boxShadow: "0 5px 16px rgba(45, 212, 191, 0.14)",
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
      <Typography
        sx={{
          color: "#ffffff",
          fontWeight: "bold",
          fontSize: 23,
          letterSpacing: "-0.02em",
        }}
      >
        GovBoard
      </Typography>
    ),
    homeUrl: "/officer/dashboard",
  };

  const SidebarFooter = ({ mini }) => (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent={mini ? "center" : "space-between"}
      spacing={mini ? 0 : 1.5}
      sx={{
        p: 1.75,
        borderTop: "1px solid",
        borderColor: "rgba(148, 163, 184, 0.2)",
        backgroundColor: "rgba(13, 23, 31, 0.45)",
        color: theme.palette.text.sidebar,
        mt: "auto",
        boxShadow: "0 -10px 24px rgba(3, 10, 15, 0.12)",
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar
          sx={{
            width: 42,
            height: 42,
            border: "2px solid rgba(94, 234, 212, 0.7)",
            backgroundColor: "#344452",
          }}
        />
        {!mini && (
          <Stack direction="column">
            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: 15 }}>
              {firstName} {lastName}
            </Typography>
            <Typography variant="caption" sx={{ color: "#a9b9bf" }}>
              {displayedPosition}
            </Typography>
          </Stack>
        )}
      </Stack>

      {!mini && (
        <IconButton
          size="small"
          onClick={handleOpen}
          sx={{
            color: "#a9b9bf",
            border: "1px solid rgba(148, 163, 184, 0.24)",
            borderRadius: 1.5,
            "&:hover": {
              color: "#ffffff",
              backgroundColor: "rgba(45, 212, 191, 0.14)",
              borderColor: "rgba(94, 234, 212, 0.5)",
            },
          }}
        >
          <ExitToAppIcon fontSize="small" />
        </IconButton>
      )}
    </Stack>
  );

  const CustomHeader = () => (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        width: "100%",
        px: { xs: 1, sm: 2.5 },
        gap: 1,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 0.8,
          borderRadius: 1.5,
          backgroundColor: "rgba(45, 212, 191, 0.14)",
          border: "1px solid rgba(94, 234, 212, 0.28)",
        }}
      >
        <Box
          sx={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            backgroundColor: theme.palette.primary.light,
            boxShadow: `0 0 0 4px ${theme.palette.primary.light}22`,
          }}
        />
        <Typography
          variant="caption"
          sx={{
            color: "rgba(238, 244, 245, 0.78)",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Officer console
        </Typography>
      </Box>
    </Box>
  );

  const theme = adminDarkTheme;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider
        navigation={navigation}
        branding={branding}
        router={router}
        session={{
          user: {
            name: `${firstName} ${lastName}`.trim() || "Officer",
            position: displayedPosition,
          },
        }}
        theme={theme}
        disableCollapsibleSidebar={true}
      >
        <Dialog
          open={open}
          onClose={handleClose}
          TransitionComponent={Transition}
          keepMounted
          slots={{ backdrop: Backdrop }}
          slotProps={{
            backdrop: {
              timeout: 500,
            },
          }}
        >
          <DialogTitle sx={{ fontWeight: "bold" }}>Log out</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to log out?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} color="secondary">
              Cancel
            </Button>
            <Button onClick={handleLogout} variant="contained" color="primary">
              Logout
            </Button>
          </DialogActions>
        </Dialog>
        <MuiDashboardLayout
          slots={{
            toolbarAccount: CustomHeader,
            sidebarFooter: SidebarFooter,
          }}
          renderPageItem={(item) => <CollapsibleNavigationItem item={item} />}
          sx={{
            backgroundColor: theme.palette.background.default,
            "& .MuiDrawer-paper": {
              backgroundColor: theme.palette.background.sidebar,
              color: theme.palette.text.sidebar,
              borderRight: "1px solid rgba(148, 163, 184, 0.13)",
              borderTop: `3px solid ${theme.palette.primary.light}`,
              boxShadow: "8px 0 30px rgba(3, 10, 15, 0.18)",
            },
            "& .MuiAppBar-root .MuiIconButton-root": {
              color: "#ffffff",
            },
            "& .MuiAppBar-root .MuiSvgIcon-root": {
              color: "#ffffff",
            },
            "& .MuiDrawer-paper .MuiPaper-root": {
              backgroundColor: theme.palette.background.sidebar,
            },
            "& .MuiDrawer-paper .Mui-selected .MuiListItemText-primary": {
              color: "#ffffff",
              fontWeight: 700,
            },
            "& .MuiDrawer-paper .Mui-selected .MuiSvgIcon-root": {
              color: "#ffffff",
            },
            "& .MuiDrawer-paper .Mui-selected .MuiTypography-caption": {
              color: "#ffffff",
            },
            "& .MuiDrawer-paper .MuiListItemText-primary": {
              color: "#e5e7eb",
              fontSize: "0.9rem",
              fontWeight: 600,
            },
            "& .MuiDrawer-paper .MuiSvgIcon-root": {
              color: "#9ca3af",
            },
            "& .MuiListItemButton-root:hover": {
              backgroundColor: "rgba(45, 212, 191, 0.12)",
            },
            "& .Mui-selected": {
              backgroundColor: "rgba(45, 212, 191, 0.18) !important",
              borderLeft: "3px solid #2dd4bf",
            },
            "& .MuiAppBar-root": {
              backgroundColor: theme.palette.background.header,
              borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
              boxShadow: "0 8px 24px rgba(3, 10, 15, 0.16)",
              zIndex: 1201,
            },
            "& .MuiListItemButton-root": {
              marginTop: "3px",
              marginBottom: "3px",
              minHeight: 46,
              borderRadius: "0 8px 8px 0",
              transition:
                "background-color 160ms ease, border-color 160ms ease, transform 160ms ease",
              "&:hover": { transform: "translateX(2px)" },
            },
            "& .MuiListItemIcon-root": { minWidth: 42 },
            "& .MuiToolbar-root": { minHeight: 72 },
          }}
        >
          <div style={{ padding: "0 0 20px" }}>
            <Outlet />
          </div>
        </MuiDashboardLayout>
      </AppProvider>
    </ThemeProvider>
  );
}
