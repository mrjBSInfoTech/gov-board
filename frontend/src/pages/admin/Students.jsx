import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Slide,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import {
  addAccount,
  deleteAccount,
  fetchAccounts,
  updateAccount,
} from "../../api/admin/accountAPI";
import {
  addStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from "../../api/admin/studentAPI";
import AccountCard from "../../components/admin/Account/AccountCard";
import AccountDelete from "../../components/admin/Account/AccountDelete";
import AccountForm from "../../components/admin/Account/AccountForm";
import StudentCard from "../../components/admin/Student/StudentCard";
import StudentDelete from "../../components/admin/Student/StudentDelete";
import StudentForm from "../../components/admin/Student/StudentForm";

const ACCOUNT_FILTERS = [
  { value: "all", label: "All students and officers" },
  { value: "officer", label: "Officers only" },
  { value: "student", label: "Students only" },
];

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function Students() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState("All");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [officerFormOpen, setOfficerFormOpen] = useState(false);
  const [officerDeleteOpen, setOfficerDeleteOpen] = useState(false);
  const [studentDeleteTarget, setStudentDeleteTarget] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const isCollegeHead =
    localStorage.getItem("admin_position") === "College Head";
  const canEditStudentDetails =
    isSuperAdmin ||
    isCollegeHead ||
    (localStorage.getItem("admin_position") === "Governor" &&
      localStorage.getItem("admin_can_edit_students") === "true");
  const canDeleteStudentRecords = isSuperAdmin || isCollegeHead;
  const canCreateStudentRecords = isSuperAdmin || isCollegeHead;

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  const closeSnackbar = (_event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "success":
        return "success.light";
      case "error":
        return "error.light";
      default:
        return "primary.light";
    }
  };

  const sectionOptions = useMemo(
    () => [
      "All",
      ...new Set(accounts.map((account) => account.section).filter(Boolean)),
    ],
    [accounts],
  );

  const filteredAccounts = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return accounts.filter((account) => {
      const matchesType =
        selectedType === "all" ||
        (selectedType === "officer" && account.is_officer) ||
        (selectedType === "student" && !account.is_officer);
      const matchesSection =
        selectedSection === "All" || account.section === selectedSection;
      const searchable =
        `${account.first_name} ${account.last_name} ${account.student_number} ${account.email || ""} ${account.position} ${account.room_name || ""} ${account.course} ${account.section} ${account.college}`.toLowerCase();
      return (
        matchesType &&
        matchesSection &&
        (!keyword || searchable.includes(keyword))
      );
    });
  }, [accounts, searchTerm, selectedSection, selectedType]);

  const filteredOfficers = useMemo(
    () => filteredAccounts.filter((account) => account.is_officer),
    [filteredAccounts],
  );

  const filteredStudents = useMemo(
    () => filteredAccounts.filter((account) => !account.is_officer),
    [filteredAccounts],
  );

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const [students, officers] = await Promise.all([
        fetchStudents(),
        fetchAccounts(),
      ]);
      setAccounts(
        [
          ...students.map((student) => ({ ...student, is_officer: false })),
          ...officers.map((officer) => ({
            ...officer,
            student_id: officer.officer_id,
            is_officer: true,
          })),
        ].sort(
          (first, second) =>
            new Date(second.date_created).getTime() -
            new Date(first.date_created).getTime(),
        ),
      );
    } catch (error) {
      showSnackbar(
        error.message || "Unable to load students and officers.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const handleStudentSubmit = async (formData) => {
    if (selectedStudent) {
      await updateStudent(selectedStudent.student_id, formData);
      showSnackbar("Student account updated.", "success");
    } else {
      await addStudent(formData);
      showSnackbar("Student account created.", "success");
    }
    setStudentFormOpen(false);
    setSelectedStudent(null);
    await loadAccounts();
  };

  const handleOfficerSubmit = async (formData) => {
    if (selectedOfficer) {
      await updateAccount(selectedOfficer.officer_id, formData);
      showSnackbar("Officer account updated.", "success");
    } else {
      await addAccount(formData);
      showSnackbar("Officer account created.", "success");
    }
    setOfficerFormOpen(false);
    setSelectedOfficer(null);
    await loadAccounts();
  };

  const handleDeleteOfficer = async (id) => {
    try {
      await deleteAccount(id);
      setOfficerDeleteOpen(false);
      setSelectedOfficer(null);
      showSnackbar("Officer account deleted.", "success");
      await loadAccounts();
    } catch (error) {
      showSnackbar(
        error.message || "Unable to delete officer account.",
        "error",
      );
    }
  };

  const handleDeleteStudent = async (id) => {
    const targetId = id || studentDeleteTarget?.student_id;
    if (!targetId) return;
    try {
      await deleteStudent(targetId);
      setStudentDeleteTarget(null);
      showSnackbar("Student account deleted.", "success");
      await loadAccounts();
    } catch (error) {
      showSnackbar(
        error.message || "Unable to delete student account.",
        "error",
      );
    }
  };

  const showOfficersSection =
    selectedType !== "student" && filteredOfficers.length > 0;
  const showStudentsSection =
    selectedType !== "officer" && filteredStudents.length > 0;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>Students</title>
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
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.5rem", sm: "2rem" },
              mb: 0.75,
            }}
          >
            Student Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage student accounts
          </Typography>
        </Box>
        {canCreateStudentRecords && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedStudent(null);
                setStudentFormOpen(true);
              }}
            >
              Add Student
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedOfficer(null);
                setOfficerFormOpen(true);
              }}
            >
              Add Officer
            </Button>
          </Box>
        )}
      </Box>

      {!loading && (
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 2.5,
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "stretch", md: "center" },
          }}
        >
          <TextField
            fullWidth
            size="small"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name, student number, course, or college"
            sx={{ maxWidth: { md: 360 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: { md: 220 } }}>
            <Select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
              aria-label="Filter by account type"
            >
              {ACCOUNT_FILTERS.map((filter) => (
                <MenuItem key={filter.value} value={filter.value}>
                  {filter.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { md: 170 } }}>
            <Select
              value={selectedSection}
              onChange={(event) => setSelectedSection(event.target.value)}
              aria-label="Filter by section"
            >
              {sectionOptions.map((section) => (
                <MenuItem key={section} value={section}>
                  {section === "All" ? "All Sections" : `Section ${section}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : !showOfficersSection && !showStudentsSection ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <Typography color="text.secondary">
              No accounts found for this filter.
            </Typography>
          </Box>
        ) : (
          <Box>
            {showOfficersSection && (
              <Box>
                {selectedType === "all" && (
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Officers ({filteredOfficers.length})
                  </Typography>
                )}
                <AccountCard
                  accounts={filteredOfficers}
                  canEdit={canEditStudentDetails}
                  canDelete={canDeleteStudentRecords}
                  onEdit={(account) => {
                    setSelectedOfficer(account);
                    setOfficerFormOpen(true);
                  }}
                  onDelete={(account) => {
                    setSelectedOfficer(account);
                    setOfficerDeleteOpen(true);
                  }}
                />
              </Box>
            )}

            {showOfficersSection && showStudentsSection && (
              <Divider sx={{ my: 3 }} />
            )}

            {showStudentsSection && (
              <Box>
                {selectedType === "all" && (
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Students ({filteredStudents.length})
                  </Typography>
                )}
                <StudentCard
                  students={filteredStudents}
                  canEdit={canEditStudentDetails}
                  canDelete={canDeleteStudentRecords}
                  onEdit={(student) => {
                    setSelectedStudent(student);
                    setStudentFormOpen(true);
                  }}
                  onDelete={(student) => setStudentDeleteTarget(student)}
                />
              </Box>
            )}
          </Box>
        )}
      </Paper>

      <StudentForm
        open={studentFormOpen}
        handleClose={() => {
          setStudentFormOpen(false);
          setSelectedStudent(null);
        }}
        selectedStudent={selectedStudent}
        onSubmit={handleStudentSubmit}
      />
      <AccountForm
        open={officerFormOpen}
        handleClose={() => {
          setOfficerFormOpen(false);
          setSelectedOfficer(null);
        }}
        selectedAccount={selectedOfficer}
        onSubmit={handleOfficerSubmit}
      />
      <AccountDelete
        open={officerDeleteOpen}
        handleClose={() => {
          setOfficerDeleteOpen(false);
          setSelectedOfficer(null);
        }}
        selectedAccount={selectedOfficer}
        onDelete={handleDeleteOfficer}
      />
      <StudentDelete
        open={Boolean(studentDeleteTarget)}
        handleClose={() => setStudentDeleteTarget(null)}
        selectedStudent={studentDeleteTarget}
        onDelete={handleDeleteStudent}
      />

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbarSeverity}
          variant="filled"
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
    </Box>
  );
}
