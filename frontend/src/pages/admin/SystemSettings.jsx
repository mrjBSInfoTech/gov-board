import { useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import BackupOutlinedIcon from "@mui/icons-material/BackupOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import {
  exportSystemBackup,
  importSystemBackup,
} from "../../api/admin/systemBackupAPI";

export default function SystemSettings() {
  const navigate = useNavigate();
  const isSuperAdmin =
    localStorage.getItem("admin_id") === "1" &&
    localStorage.getItem("admin_position") === "Super Admin";
  const [passwordDialogAction, setPasswordDialogAction] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [importPassword, setImportPassword] = useState("");
  const [backupFile, setBackupFile] = useState(null);
  const [importConfirmationOpen, setImportConfirmationOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [feedback, setFeedback] = useState(null);
  const fileInputRef = useRef(null);

  if (!isSuperAdmin) {
    return <Navigate to="/admin/settings" replace />;
  }

  const openPasswordPrompt = (action) => {
    setPasswordInput("");
    setPasswordDialogAction(action);
  };

  const handleExport = async (password) => {
    setBusy("export");
    setFeedback(null);
    try {
      const response = await exportSystemBackup(password);
      const filenameMatch =
        response.headers["content-disposition"]?.match(/filename="([^"]+)"/);
      const downloadUrl = URL.createObjectURL(response.data);
      const downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download =
        filenameMatch?.[1] || "gov-board-backup.zip";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setFeedback({ severity: "success", message: "Backup exported." });
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setBusy("");
    }
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    const action = passwordDialogAction;
    const password = passwordInput;
    setPasswordDialogAction("");
    setPasswordInput("");
    if (action === "export") void handleExport(password);
    if (action === "import") {
      setImportPassword(password);
      setImportConfirmationOpen(true);
    }
  };

  const handleImport = async () => {
    if (!backupFile) return;
    setBusy("import");
    setImportConfirmationOpen(false);
    setFeedback(null);
    try {
      const result = await importSystemBackup(backupFile, importPassword);
      setBackupFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({ severity: "success", message: result.message });
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setImportPassword("");
      setBusy("");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 960 }}>
      <Helmet titleTemplate="%s - GovBoard">
        <title>System Settings</title>
      </Helmet>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 0.5 }}
      >
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          System settings
        </Typography>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/admin/settings")}
          sx={{ minHeight: 44, alignSelf: { xs: "flex-start", sm: "center" } }}
        >
          Personal settings
        </Button>
      </Stack>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Export or restore the complete GovBoard system.
      </Typography>
      {feedback && (
        <Alert severity={feedback.severity} sx={{ mb: 2 }} aria-live="polite">
          {feedback.message}
        </Alert>
      )}
      <Stack spacing={3}>
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <BackupOutlinedIcon color="primary" />
              <Typography variant="h6">System backup</Typography>
            </Stack>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Export system records and uploaded files to a secure ZIP backup.
            </Typography>
            <Button
              variant="contained"
              startIcon={
                busy === "export"
                  ? <CircularProgress size={18} color="inherit" />
                  : <FileDownloadOutlinedIcon />
              }
              onClick={() => openPasswordPrompt("export")}
              disabled={Boolean(busy)}
              sx={{ minHeight: 44 }}
            >
              Export backup
            </Button>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <FileUploadOutlinedIcon color="primary" />
              <Typography variant="h6">Restore from backup</Typography>
            </Stack>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Import replaces all current system records and uploaded files.
              This cannot be undone.
            </Alert>
            <Stack spacing={2} sx={{ maxWidth: 520 }}>
              <Button component="label" variant="outlined" disabled={Boolean(busy)}>
                Choose backup ZIP
                <input
                  ref={fileInputRef}
                  hidden
                  type="file"
                  accept=".zip,application/zip"
                  onChange={(event) =>
                    setBackupFile(event.target.files?.[0] || null)
                  }
                />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {backupFile
                  ? backupFile.name
                  : "No backup file selected. ZIP files up to 2 GB are supported."}
              </Typography>
              <Button
                variant="contained"
                color="warning"
                startIcon={
                  busy === "import"
                    ? <CircularProgress size={18} color="inherit" />
                    : <FileUploadOutlinedIcon />
                }
                onClick={() => openPasswordPrompt("import")}
                disabled={Boolean(busy) || !backupFile}
                sx={{ alignSelf: "flex-start", minHeight: 44 }}
              >
                Import and replace system data
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <Dialog
        open={Boolean(passwordDialogAction)}
        onClose={() => {
          setPasswordDialogAction("");
          setPasswordInput("");
        }}
      >
        <Box component="form" onSubmit={handlePasswordSubmit}>
          <DialogTitle>
            Confirm password to {passwordDialogAction} backup
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Enter your admin password to continue.
            </DialogContentText>
            <TextField
              autoFocus
              fullWidth
              label="Admin password"
              type="password"
              autoComplete="current-password"
              required
              value={passwordInput}
              onChange={(event) => setPasswordInput(event.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button
              type="button"
              onClick={() => {
                setPasswordDialogAction("");
                setPasswordInput("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Continue
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={importConfirmationOpen}
        onClose={() => {
          setImportConfirmationOpen(false);
          setImportPassword("");
        }}
      >
        <DialogTitle>Replace current system data?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will replace the current database records and uploaded files
            with the selected backup. Continue only if you are sure.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setImportConfirmationOpen(false);
              setImportPassword("");
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleImport}
            disabled={Boolean(busy)}
          >
            Continue restore
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
