import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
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

/**
 * Displays full student account details inside a themed modal dialog.
 */
function StudentInfo({ open, handleClose, selectedStudent }) {
  const student = selectedStudent;

  return (
    <DirectoryInfoDialog
      open={open}
      onClose={handleClose}
      title="Student Information"
      icon={<SchoolOutlinedIcon sx={{ color: "#2563eb", fontSize: 20 }} />}
      record={student}
      badgeLabel="Student"
      accentColor="#2563eb"
      fields={
        student
          ? [
              {
                label: "Name",
                value: `${student.first_name || "N/A"} ${student.last_name || ""}`.trim(),
              },
              { label: "Student Number", value: student.student_number },
              { label: "Email", value: student.email, fullWidth: true },
              { label: "College", value: student.college },
              { label: "Course", value: student.course },
              { label: "Year", value: student.year },
              { label: "Section", value: student.section },
              { label: "Position", value: student.position || "Student" },
              { label: "Date Created", value: formatDate(student.date_created) },
            ]
          : []
      }
    />
  );
}

export default StudentInfo;
