import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

/**
 * Theme-aware, responsive metric card shared across Admin, Officer, and Student dashboards.
 */
export default function DashboardMetricCard({
  title,
  value,
  subtitle,
  icon,
  accentColor = "#0f766e",
  iconBackground,
  action,
  buttonLabel,
}) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        width: "100%",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        position: "relative",
        overflow: "hidden",
        borderColor: "divider",
        bgcolor: "background.paper",
        transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: iconBackground || accentColor,
        },
        "&:hover": {
          transform: "translateY(-2px)",
          borderColor: alpha(accentColor, 0.55),
          boxShadow: `0 12px 28px ${alpha(accentColor, 0.14)}`,
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2.25, sm: 2.75, md: 3 },
          "&:last-child": { pb: { xs: 2.25, sm: 2.75, md: 3 } },
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
            mb: { xs: 2, sm: 2.5 },
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="overline"
              sx={{
                display: "block",
                color: "text.secondary",
                fontWeight: 700,
                letterSpacing: "0.08em",
                lineHeight: 1.4,
                mb: 0.5,
              }}
            >
              {title}
            </Typography>
            {value !== undefined && value !== null && (
              <Typography
                component="p"
                sx={{
                  m: 0,
                  fontWeight: 800,
                  fontSize:
                    typeof value === "string" && value.length > 8
                      ? { xs: "1.25rem", sm: "1.5rem", md: "1.65rem" }
                      : { xs: "1.875rem", sm: "2.25rem", md: "2.5rem" },
                  lineHeight: 1.15,
                  color: "text.primary",
                  fontVariantNumeric: "tabular-nums",
                  wordBreak: "break-word",
                }}
              >
                {value}
              </Typography>
            )}
          </Box>

          <Box
            sx={{
              width: { xs: 46, sm: 54 },
              height: { xs: 46, sm: 54 },
              flexShrink: 0,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              background: iconBackground || accentColor,
              boxShadow: `0 8px 18px ${alpha(accentColor, 0.28)}`,
              "& svg": {
                fontSize: { xs: 24, sm: 30 },
              },
            }}
          >
            {icon}
          </Box>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            lineHeight: 1.5,
            flexGrow: 1,
          }}
        >
          {subtitle}
        </Typography>

        {action && buttonLabel && (
          <Box
            sx={{
              pt: 1.5,
              mt: "auto",
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Button
              variant="text"
              endIcon={<ArrowForwardOutlinedIcon />}
              onClick={action}
              sx={{
                p: 0,
                minHeight: 32,
                minWidth: 0,
                fontWeight: 700,
                justifyContent: "flex-start",
                textAlign: "left",
                color: "primary.main",
                "&:hover": {
                  bgcolor: "transparent",
                  textDecoration: "underline",
                },
              }}
            >
              {buttonLabel}
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
