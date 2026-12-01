import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { useTheme } from "@mui/material/styles";
import DirectoryInfoDialog from "../../common/DirectoryInfoDialog";

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const capitalize = (text) => {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/**
 * Displays full officer profile details and room permissions.
 */
function AccountInfo({ open, handleClose, selectedAccount }) {
  const theme = useTheme();
  const officer = selectedAccount;

  return (
    <DirectoryInfoDialog
      open={open}
      onClose={handleClose}
      title="Officer Information"
      icon={<GroupsOutlinedIcon sx={{ color: theme.palette.primary.main, fontSize: 20 }} />}
      record={officer}
      badgeLabel={officer?.position || capitalize(officer?.role) || "Officer"}
      accentColor={theme.palette.primary.main}
      fields={
        officer
          ? [
              {
                label: "Name",
                value: `${officer.first_name || "N/A"} ${officer.last_name || ""}`.trim(),
              },
              { label: "Student Number", value: officer.student_number },
              { label: "Email", value: officer.email, fullWidth: true },
              { label: "Role", value: capitalize(officer.role) },
              { label: "Position", value: officer.position },
              { label: "Assigned Room", value: officer.room_name || "Unassigned" },
              { label: "College", value: officer.college },
              { label: "Course", value: officer.course },
              { label: "Year", value: officer.year },
              { label: "Section", value: officer.section },
              { label: "Date Created", value: formatDate(officer.date_created) },
            ]
          : []
      }
      permissions={
        officer
          ? [
              { label: "Add", enabled: Boolean(officer.can_add) },
              { label: "Edit", enabled: Boolean(officer.can_edit) },
              { label: "Delete", enabled: Boolean(officer.can_delete) },
              { label: "Moderate", enabled: Boolean(officer.can_moderate) },
            ]
          : []
      }
    />
  );
}

export default AccountInfo;
