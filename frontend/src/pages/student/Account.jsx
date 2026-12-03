import { Helmet } from "react-helmet-async";
import { Box, Typography } from "@mui/material";
import AccountSettings from "../../components/account/AccountSettings";

export default function StudentAccount() {
  return (
    <Box
      sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1440, mx: "auto", width: "100%" }}
    >
      <Helmet titleTemplate="%s - GovBoard">
        <title>Account</title>
      </Helmet>
      <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            fontSize: { xs: "1.5rem", sm: "2rem" },
            mb: 0.75,
          }}
        >
          Account
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your student information and password.
        </Typography>
      </Box>
      <AccountSettings
        role="student"
        onProfileUpdated={(profile) => {
          localStorage.setItem("student_first_name", profile.first_name);
          localStorage.setItem("student_last_name", profile.last_name);
          localStorage.setItem("student_student_number", profile.student_number);
          window.dispatchEvent(new Event("student-profile-updated"));
        }}
      />
    </Box>
  );
}
