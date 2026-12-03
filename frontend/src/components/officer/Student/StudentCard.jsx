import { useState } from "react";
import { Box, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import DirectoryCardGrid from "../../common/DirectoryCardGrid";
import DirectoryInfoDialog from "../../common/DirectoryInfoDialog";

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
  const [selectedMember, setSelectedMember] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);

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

  const selectedIsOfficer = selectedMember?.member_type === "Officer";
  const selectedMutedUntil = formatMutedUntil(selectedMember?.muted_until);

  return (
    <>
      <DirectoryCardGrid
        items={members}
        listAriaLabel="Room members"
        getKey={(member) => `${member.member_type}-${member.id}`}
        getAccentColor={(member, theme) =>
          member.member_type === "Officer" ? theme.palette.primary.main : "#2563eb"
        }
        getSubtitle={(member) => member.student_number || "No student number"}
        getChip={(member, theme) => {
          const isOfficer = member.member_type === "Officer";
          const isDark = theme.palette.mode === "dark";
          if (isOfficer) {
            return {
              label: member.position || "Officer",
              color: theme.palette.success.main,
              backgroundColor: isDark ? "rgba(34, 197, 94, 0.16)" : "#dcfce7",
            };
          }
          return {
            label: member.member_type || "Student",
            color: isDark ? "#60a5fa" : "#2563eb",
            backgroundColor: isDark ? "rgba(59, 130, 246, 0.16)" : "#eff6ff",
          };
        }}
        getTopBadge={(member, theme) => {
          const isMuted = Boolean(member.muted_until);
          const mutedUntil = formatMutedUntil(member.muted_until);
          const isDark = theme.palette.mode === "dark";

          if (isMuted) {
            return {
              label: "Muted",
              title: mutedUntil ? `Muted until ${mutedUntil}` : "Muted",
              icon: <VolumeOffIcon />,
              color: isDark ? theme.palette.warning.light : theme.palette.warning.dark,
              backgroundColor: isDark ? "rgba(245, 158, 11, 0.16)" : "#fffbeb",
              borderColor: isDark
                ? "rgba(245, 158, 11, 0.35)"
                : theme.palette.warning.light,
            };
          }

          return {
            label: "Active",
            icon: <CheckCircleOutlineIcon />,
            color: isDark ? theme.palette.success.light : theme.palette.success.dark,
            backgroundColor: isDark ? "rgba(34, 197, 94, 0.16)" : "#f0fdf4",
            borderColor: isDark
              ? "rgba(34, 197, 94, 0.35)"
              : theme.palette.success.light,
          };
        }}
        getSecondaryLine={(member) => {
          const isMuted = Boolean(member.muted_until);
          const mutedUntil = formatMutedUntil(member.muted_until);
          const academicLine = [
            member.year && member.section
              ? `Year ${member.year} - ${member.section}`
              : member.year
                ? `Year ${member.year}`
                : member.section
                  ? `Section ${member.section}`
                  : "",
          ]
            .filter(Boolean)
            .join(" • ");

          if (isMuted && mutedUntil) {
            return academicLine
              ? `${academicLine} • Muted until ${mutedUntil}`
              : `Muted until ${mutedUntil}`;
          }

          return academicLine || "No additional membership details";
        }}
        onViewDetails={(member) => {
          setSelectedMember(member);
          setInfoOpen(true);
        }}
        renderFooterActions={renderActions}
      />

      <DirectoryInfoDialog
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={selectedIsOfficer ? "Officer Information" : "Student Information"}
        icon={
          <SchoolOutlinedIcon
            sx={{ color: selectedIsOfficer ? "primary.main" : "#2563eb", fontSize: 20 }}
          />
        }
        record={selectedMember}
        badgeLabel={
          selectedIsOfficer
            ? selectedMember?.position || "Officer"
            : selectedMember?.member_type || "Student"
        }
        accentColor={selectedIsOfficer ? undefined : "#2563eb"}
        fields={
          selectedMember
            ? [
                {
                  label: "Name",
                  value: `${selectedMember.first_name || "N/A"} ${selectedMember.last_name || ""}`.trim(),
                },
                { label: "Student Number", value: selectedMember.student_number },
                { label: "Member Type", value: selectedMember.member_type || "Student" },
                { label: "Position", value: selectedMember.position || "Student" },
                { label: "Year", value: selectedMember.year },
                { label: "Section", value: selectedMember.section },
                {
                  label: "Status",
                  value: selectedMember.muted_until
                    ? selectedMutedUntil
                      ? `Muted until ${selectedMutedUntil}`
                      : "Muted"
                    : "Active",
                  fullWidth: true,
                },
              ]
            : []
        }
      />
    </>
  );
}
