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
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import DashboardMetricCard from "../../components/common/DashboardMetricCard";
import { API_BASE_URL } from "../../api/apiBaseURL";

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    announcements: 0,
    account: 0,
    moderate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const token = localStorage.getItem("officer_token");
        if (!token) {
          setError("Officer session is missing.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/officer/dashboard/summary`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.message || "Failed to load dashboard summary");
        }

        const data = await response.json();
        setSummary({
          announcements: Number(data.announcements || 0),
          account: Number(data.account || 0),
          moderate: Number(data.moderate || 0),
        });
      } catch (err) {
        console.error("Failed to load officer dashboard summary:", err);
        setError(err.message || "Unable to load dashboard summary.");
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  const cards = [
    {
      title: "Announcements",
      value: summary.announcements,
      subtitle: "Published in your rooms",
      icon: <CampaignOutlinedIcon />,
      accentColor: "#0f766e",
      iconBackground: "linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)",
      action: () => navigate("/officer/rooms/main"),
      buttonLabel: "Open announcements",
    },
    {
      title: "Account",
      value: summary.account,
      subtitle: "Officer profile and access",
      icon: <GroupsOutlinedIcon />,
      accentColor: "#2563eb",
      iconBackground: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      action: () => navigate("/officer/account"),
      buttonLabel: "Manage account",
    },
    {
      title: "Moderate",
      value: summary.moderate,
      subtitle: "Students in your section",
      icon: <GavelOutlinedIcon />,
      accentColor: "#d97706",
      iconBackground: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      action: () => navigate("/officer/rooms/main"),
      buttonLabel: "Open rooms",
    },
  ];

  const quickActions = [
    { label: "Rooms & Announcements", path: "/officer/rooms/main" },
    { label: "Account", path: "/officer/account" },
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
          Welcome back. Here’s a quick snapshot of your officer tools.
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
        </>
      )}
    </Box>
  );
}
