import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import DashboardMetricCard from "../../components/common/DashboardMetricCard";
import { fetchMyRooms } from "../../api/roomAPI";

export default function Dashboard() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem("student_first_name") || "Student";
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    let active = true;
    fetchMyRooms()
      .then((list) => {
        if (active) setRooms(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setRooms([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const primaryRoomPath = rooms[0]?.room_id
    ? `/student/rooms/${rooms[0].room_id}/hub`
    : "/student/rooms/main";

  const cards = [
    {
      title: "Announcements",
      value: rooms.length ? rooms[0].room_name : "Rooms",
      subtitle: rooms.length
        ? `Latest updates in ${rooms[0].room_name}`
        : "Join a room to view announcements",
      icon: <CampaignOutlinedIcon />,
      accentColor: "#0f766e",
      iconBackground: "linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)",
      action: () => navigate(primaryRoomPath),
      buttonLabel: "Open announcements",
    },
    {
      title: "Joined Rooms",
      value: rooms.length,
      subtitle:
        rooms.length === 1
          ? "You are currently in 1 room"
          : `You are currently in ${rooms.length} rooms`,
      icon: <MeetingRoomOutlinedIcon />,
      accentColor: "#2563eb",
      iconBackground: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      action: () => navigate("/student/rooms/main"),
      buttonLabel: "Open rooms",
    },
    {
      title: "Account",
      value: "Active",
      subtitle: "Manage your profile, email, and password",
      icon: <PersonOutlineOutlinedIcon />,
      accentColor: "#d97706",
      iconBackground: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      action: () => navigate("/student/account"),
      buttonLabel: "Manage account",
    },
  ];

  const quickActions = [
    { label: "Rooms & Announcements", path: "/student/rooms/main" },
    { label: "My Account", path: "/student/account" },
  ];

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1440, mx: "auto", width: "100%" }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Home</title>
      </Helmet>

      <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800, fontSize: { xs: "1.5rem", sm: "2rem" }, mb: 0.75 }}
        >
          Welcome back, {firstName}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here’s a quick overview of your student panel.
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} sx={{ mb: { xs: 3, md: 4 } }}>
        {cards.map((card, index) => (
          <Grid
            key={card.title}
            size={{ xs: 12, sm: index === 2 ? 12 : 6, md: 4 }}
            sx={{ display: "flex" }}
          >
            <DashboardMetricCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Paper variant="outlined" sx={{ p: { xs: 2.25, sm: 3 }, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Quick actions
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, max-content))",
            },
            gap: 1.5,
          }}
        >
          {quickActions.map((item) => (
            <Button
              key={item.label}
              variant="contained"
              onClick={() => navigate(item.path)}
              sx={{ borderRadius: 2, px: 2.5, py: 1.1 }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
