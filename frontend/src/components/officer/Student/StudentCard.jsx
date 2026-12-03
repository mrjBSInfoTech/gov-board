import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";

const formatMutedUntil = (mutedUntil) => {
  if (!mutedUntil) return "";
  const date = new Date(mutedUntil);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
};

export default function StudentCard({
  members = [],
  renderActions,
  emptyMessage = "No room members found.",
}) {
  if (!members.length) {
    return (
      <Box
        role="status"
        sx={{
          py: 6,
          px: 2,
          textAlign: "center",
          border: "1px dashed",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography color="text.secondary">{emptyMessage}</Typography>
      </Box>
    );
  }

  return (
    <Box
      role="list"
      aria-label="Room members"
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(3, minmax(0, 1fr))",
          xl: "repeat(4, minmax(0, 1fr))",
        },
        gap: 2,
        minWidth: 0,
      }}
    >
      {members.map((member) => {
        const fullName =
          `${member.first_name || ""} ${member.last_name || ""}`.trim() ||
          "Room member";
        const initials =
          `${member.first_name?.[0] || ""}${member.last_name?.[0] || ""}`.toUpperCase() ||
          "?";
        const isMuted = Boolean(member.muted_until);
        const mutedUntil = formatMutedUntil(member.muted_until);
        const isOfficer = member.member_type === "Officer";
        const actions = renderActions?.(member);

        return (
          <Card
            key={`${member.member_type}-${member.id}`}
            role="listitem"
            variant="outlined"
            sx={{
              minWidth: 0,
              height: "100%",
              borderRadius: 2.5,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <CardContent
              sx={{
                p: 2,
                "&:last-child": { pb: 2 },
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  aria-hidden="true"
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: isOfficer ? "secondary.main" : "primary.main",
                    fontWeight: 700,
                  }}
                >
                  {initials}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    noWrap
                    title={fullName}
                  >
                    {fullName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {member.student_number || "No student number"}
                  </Typography>
                </Box>
              </Stack>

              <Stack
                direction="row"
                spacing={0.75}
                useFlexGap
                flexWrap="wrap"
                sx={{ mt: 1.5 }}
              >
                <Chip
                  size="small"
                  label={member.member_type || "Member"}
                  color={isOfficer ? "secondary" : "primary"}
                  variant="outlined"
                />
                {member.position && (
                  <Chip size="small" label={member.position} variant="outlined" />
                )}
                {isMuted && (
                  <Chip
                    size="small"
                    icon={<VolumeOffIcon />}
                    label={mutedUntil ? `Muted until ${mutedUntil}` : "Muted"}
                    color="warning"
                    variant="outlined"
                    sx={{
                      maxWidth: "100%",
                      height: "auto",
                      "& .MuiChip-label": {
                        display: "block",
                        whiteSpace: "normal",
                        py: 0.4,
                      },
                    }}
                  />
                )}
                {!isMuted && (
                  <Chip
                    size="small"
                    icon={<CheckCircleOutlineIcon />}
                    label="Active"
                    color="success"
                    variant="outlined"
                  />
                )}
              </Stack>

              <Stack spacing={0.75} sx={{ mt: 1.5, flex: 1 }}>
                {member.year && (
                  <Typography variant="body2" color="text.secondary">
                    Year: {member.year}
                  </Typography>
                )}
                {member.section && (
                  <Typography variant="body2" color="text.secondary">
                    Section: {member.section}
                  </Typography>
                )}
                {!member.year && !member.section && !member.position && (
                  <Typography variant="body2" color="text.secondary">
                    No additional membership details
                  </Typography>
                )}
              </Stack>

              {actions && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  <Box
                    role="group"
                    aria-label={`Moderation actions for ${fullName}`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      flexWrap: "wrap",
                      gap: 0.5,
                    }}
                  >
                    {actions}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}
