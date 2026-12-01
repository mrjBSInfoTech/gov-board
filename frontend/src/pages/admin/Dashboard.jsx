import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import DashboardMetricCard from "../../components/common/DashboardMetricCard";
import { fetchAccounts } from "../../api/admin/accountAPI";
import { fetchRooms } from "../../api/admin/roomAPI";
import { fetchStudents } from "../../api/admin/studentAPI";

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    officials: 0,
    rooms: 0,
    students: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboardSummary = async () => {
      try {
        const [officials, rooms, students] = await Promise.all([
          fetchAccounts(),
          fetchRooms(),
          fetchStudents(),
        ]);

        setSummary({
          officials: Array.isArray(officials) ? officials.length : 0,
          rooms: Array.isArray(rooms) ? rooms.length : 0,
          students: Array.isArray(students) ? students.length : 0,
        });
      } catch (err) {
        console.error("Failed to load dashboard summary:", err);
        setError(err.message || "Unable to load dashboard summary.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboardSummary();
  }, []);

  const dashboardCards = [
    {
      title: "Officers",
      value: summary.officials,
      subtitle: "Active officers in the system",
      icon: <PeopleAltOutlinedIcon />,
      accentColor: "#0f766e",
      iconBackground: "linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)",
      action: () => navigate("/admin/account/students"),
      buttonLabel: "Manage students and officers",
    },
    {
      title: "Rooms",
      value: summary.rooms,
      subtitle: "Assigned rooms for announcements",
      icon: <MeetingRoomOutlinedIcon />,
      accentColor: "#2563eb",
      iconBackground: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      action: () => navigate("/admin/rooms/main"),
      buttonLabel: "View rooms",
    },
    {
      title: "Students",
      value: summary.students,
      subtitle: "Registered student accounts",
      icon: <SchoolOutlinedIcon />,
      accentColor: "#d97706",
      iconBackground: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      action: () => navigate("/admin/account/students"),
      buttonLabel: "Review students",
    },
  ];

  const quickLinks = [
    { label: "Admins", path: "/admin/account/admins" },
    { label: "Students", path: "/admin/account/students" },
    { label: "Rooms", path: "/admin/rooms/main" },
    { label: "Audit Log", path: "/admin/audit" },
  ];

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1440, mx: "auto", width: "100%" }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Dashboard</title>
      </Helmet>

      <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800, fontSize: { xs: "1.5rem", sm: "2rem" }, mb: 0.75 }}
        >
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back! Here is a quick overview of your administration data.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} sx={{ mb: { xs: 3, md: 4 } }}>
            {dashboardCards.map((card, index) => (
              <Grid
                key={card.title}
                size={{ xs: 12, sm: index === 2 ? 12 : 6, md: 4 }}
                sx={{ display: "flex" }}
              >
                <DashboardMetricCard {...card} />
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Paper
                variant="outlined"
                sx={{ p: { xs: 2.25, sm: 3 }, borderRadius: 3, height: "100%" }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Quick actions
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                      md: "repeat(4, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                  }}
                >
                  {quickLinks.map((item) => (
                    <Button
                      key={item.label}
                      variant="contained"
                      fullWidth
                      onClick={() => navigate(item.path)}
                      sx={{ borderRadius: 2, py: 1.1 }}
                    >
                      {item.label}
                    </Button>
                  ))}
                </Box>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <Paper
                variant="outlined"
                sx={{ p: { xs: 2.25, sm: 3 }, borderRadius: 3, height: "100%" }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  System highlights
                </Typography>

                <Box sx={{ display: "grid", gap: 1.25 }}>
                  <Typography variant="body2" color="text.secondary">
                    • Keep records updated for officials and students.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Add or edit room assignments for community announcements.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Review the audit log to track recent administrative actions.
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}
