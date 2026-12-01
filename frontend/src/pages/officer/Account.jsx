import { Helmet } from "react-helmet-async";
import { Box, Typography } from "@mui/material";
import AccountSettings from "../../components/account/AccountSettings";

export default function OfficerAccount() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Account</title>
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
            Account
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your officer information and password.
          </Typography>
        </Box>
      </Box>
      <AccountSettings
        role="officer"
        onProfileUpdated={(profile) => {
          localStorage.setItem("officer_first_name", profile.first_name);
          localStorage.setItem("officer_last_name", profile.last_name);
          localStorage.setItem(
            "officer_student_number",
            profile.student_number,
          );
          window.dispatchEvent(new Event("officer-profile-updated"));
        }}
      />
    </Box>
  );
}
