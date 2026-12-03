import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Slide,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Lock as LockIcon,
  Person as PersonIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { loginUser } from "../../api/admin/adminAuthenticationAPI";
import GovBoardLogo from "../../assets/GovBoardLogo.png";
import { clearAuthData, setToken } from "../../../utils/auth";

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [module, setModule] = useState("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleLogin();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [username, password]);

  const showSnackbar = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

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

  const handleLogin = async () => {
    if (!username || !password) {
      showSnackbar("Please fill in all fields", "error");
      return;
    }

    try {
      const data = await loginUser({ username, password });

      clearAuthData("admin");
      setToken("admin", data.token);

      localStorage.setItem("admin_token", data.token || "");
      localStorage.setItem("admin_id", data.admin_id);
      localStorage.setItem("admin_username", data.username || "");
      localStorage.setItem("admin_first_name", data.first_name || "");
      localStorage.setItem("admin_last_name", data.last_name || "");
      localStorage.setItem("admin_position", data.position || "");
      localStorage.setItem("admin_college", data.college || "");
      localStorage.setItem(
        "admin_can_edit_students",
        String(Boolean(data.can_edit_students)),
      );

      showSnackbar("Login successful!", "success");
      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      showSnackbar(`Login failed: ${error.message}`, "error");
    }
  };

  const handleModuleChange = (event) => {
    const selectedModule = event.target.value;
    setModule(selectedModule);

    if (selectedModule === "Student") {
      navigate("/student/login");
    } else if (selectedModule === "Admin") {
      navigate("/admin/login");
    }
  };

  return (
    <Container
      maxWidth={false}
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        padding: "20px",
        backgroundColor: theme.palette.background.default,
        backgroundImage:
          "radial-gradient(circle at top, rgba(45, 212, 191, 0.12), transparent 52%)",
        overflowY: "auto",
      }}
    >
      <Helmet titleTemplate="%s - GovBoard">
        <title>Login</title>
      </Helmet>

      <Paper
        elevation={0}
        sx={{
          backgroundColor: theme.palette.background.paper,
          padding: isMobile ? "25px 20px" : "40px 35px",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "450px",
          border: "1px solid",
          borderColor: theme.palette.divider,
          borderTop: `3px solid ${theme.palette.primary.main}`,
          boxShadow: "0px 20px 50px rgba(3, 10, 15, 0.45)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mb: 2,
            height: 68,
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={GovBoardLogo}
            alt="GovBoard"
            sx={{
              height: 112,
              width: "auto",
              objectFit: "contain",
              display: "block",
              transform: "translateY(4%)",
            }}
          />
        </Box>

        <Typography
          variant="h6"
          align="center"
          gutterBottom
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            mb: 3,
            fontSize: { xs: "1.2rem", sm: "1.4rem" },
          }}
        >
          Log In
        </Typography>

        <Stack spacing={2.5}>
          <Box>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: theme.palette.text.secondary,
                mb: 0.75,
                ml: 0.5,
                fontSize: "0.95rem",
              }}
            >
              Module
            </Typography>
            <Select
              fullWidth
              variant="outlined"
              name="course"
              size="small"
              value={module}
              onChange={handleModuleChange}
              sx={{
                borderRadius: "10px",
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                fontSize: "0.95rem",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: theme.palette.divider,
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: theme.palette.text.secondary,
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: theme.palette.primary.main,
                  borderWidth: "2px",
                },
              }}
            >
              <MenuItem value="Admin">Admin</MenuItem>
              <MenuItem value="Student">Student</MenuItem>
            </Select>
          </Box>

          <Box>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: theme.palette.text.secondary,
                mb: 0.75,
                ml: 0.5,
                fontSize: "0.95rem",
              }}
            >
              Username
            </Typography>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon
                      sx={{ color: theme.palette.primary.main, fontSize: "1.25rem" }}
                    />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: "10px",
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.divider,
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.text.secondary,
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.primary.main,
                    borderWidth: "2px",
                  },
                  "& .MuiInputBase-input::placeholder": {
                    color: theme.palette.text.disabled,
                    opacity: 1,
                  },
                  fontSize: "0.95rem",
                },
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: theme.palette.text.secondary,
                mb: 0.75,
                ml: 0.5,
                fontSize: "0.95rem",
              }}
            >
              Password
            </Typography>
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              variant="outlined"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon
                      sx={{ color: theme.palette.primary.main, fontSize: "1.25rem" }}
                    />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      edge="end"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((prev) => !prev)}
                      sx={{ color: theme.palette.text.secondary }}
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: "10px",
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.divider,
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.text.secondary,
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: theme.palette.primary.main,
                    borderWidth: "2px",
                  },
                  "& .MuiInputBase-input::placeholder": {
                    color: theme.palette.text.disabled,
                    opacity: 1,
                  },
                  fontSize: "0.95rem",
                },
              }}
            />
          </Box>

          <Button
            variant="contained"
            fullWidth
            onClick={handleLogin}
            sx={{
              height: "48px",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "16px",
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.background.sidebar || "#0d171f",
              borderRadius: "10px",
              mt: 1.5,
              "&:hover": {
                backgroundColor: theme.palette.primary.light,
                transform: "translateY(-1px)",
                boxShadow: "0px 8px 20px rgba(45, 212, 191, 0.28)",
              },
              transition: "all 0.2s ease",
              boxShadow: "0px 4px 12px rgba(45, 212, 191, 0.2)",
            }}
          >
            Login
          </Button>
        </Stack>
      </Paper>
      <Snackbar
        open={snackbarOpen}
        severity={snackbarSeverity}
        variant="filled"
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbarSeverity}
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
    </Container>
  );
};

export default Login;
