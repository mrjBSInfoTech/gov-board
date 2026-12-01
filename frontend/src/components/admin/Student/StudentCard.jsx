import { useState } from "react";
import DirectoryCardGrid from "../../common/DirectoryCardGrid";
import StudentInfo from "./StudentInfo";

/**
 * Responsive card gallery displaying student records.
 */
export default function StudentCard({
  students = [],
  canEdit = false,
  canDelete = false,
  onEdit,
  onDelete,
}) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <DirectoryCardGrid
        items={students}
        getKey={(student) => `student-${student.student_id}`}
        getAccentColor={() => "#2563eb"}
        getSubtitle={(student) => student.student_number || "No student number"}
        getChip={(_student, theme) => ({
          label: "Student",
          color: "#2563eb",
          backgroundColor:
            theme.palette.mode === "dark" ? "rgba(59, 130, 246, 0.16)" : "#eff6ff",
        })}
        getSecondaryLine={(student) =>
          [
            student.course,
            student.year && student.section
              ? `Year ${student.year} - ${student.section}`
              : student.section,
          ]
            .filter(Boolean)
            .join(" • ")
        }
        canEdit={canEdit}
        canDelete={canDelete}
        onViewDetails={(student) => {
          setSelectedStudent(student);
          setInfoOpen(true);
        }}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      <StudentInfo
        open={infoOpen}
        handleClose={() => setInfoOpen(false)}
        selectedStudent={selectedStudent}
      />
    </>
  );
}
